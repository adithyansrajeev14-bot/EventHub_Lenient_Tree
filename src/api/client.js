import axios from 'axios';
import { supabase } from '../lib/supabase.js';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '/api').trim();
  if (!raw || raw.includes('.supabase.co')) {
    return '/api';
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(raw)
  ) {
    return '/api';
  }
  const withoutTrailingSlash = raw.replace(/\/+$/, '') || '/api';
  return withoutTrailingSlash.endsWith('/api')
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}/api`;
}

export class ApiClientError extends Error {
  constructor(message, code = 'API_ERROR', status = 500) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const DEMO_TOKEN_STORAGE_KEY = 'eventhub_demo_token';

apiClient.interceptors.request.use(async (config) => {
  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
  } else if (typeof window !== 'undefined') {
    const demoToken = window.localStorage.getItem(DEMO_TOKEN_STORAGE_KEY);
    if (demoToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${demoToken}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    if (
      typeof response.data === 'string' &&
      response.data.trimStart().startsWith('<')
    ) {
      return Promise.reject(
        new ApiClientError(
          'API endpoint returned HTML instead of JSON. Ensure the API Worker is deployed and bound to /api/*.',
          'API_MISCONFIGURED',
          502
        )
      );
    }
    return response;
  },
  async (error) => {
    const status = error?.response?.status ?? 500;
    const serverError = error?.response?.data?.error;
    const code = serverError?.code || 'API_ERROR';
    const message =
      serverError?.message ||
      (status === 0 || !error?.response
        ? 'Cannot reach the EventHub API server. Check that it is running.'
        : 'Request failed. Please try again.');

    if (status === 401) {
      if (supabase) {
        await supabase.auth.signOut().catch(() => {});
      } else if (typeof window !== 'undefined') {
        window.localStorage.removeItem(DEMO_TOKEN_STORAGE_KEY);
      }
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }
    }

    return Promise.reject(new ApiClientError(message, code, status));
  }
);
