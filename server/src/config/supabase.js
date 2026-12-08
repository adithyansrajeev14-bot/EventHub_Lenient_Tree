import { createClient } from '@supabase/supabase-js';
import { mockSupabaseClient } from '../mock/mockSupabase.js';
import { ApiError } from '../utils/ApiError.js';

let cachedClient = null;
let cachedSignature = '';
let loggedMockNotice = false;
let runtimeEnv = null;
let requireSupabaseRuntime = false;

export function setRuntimeEnv(env, { requireSupabase = true } = {}) {
  runtimeEnv = env && typeof env === 'object' ? env : null;
  requireSupabaseRuntime = requireSupabase;
}

export function getEnvValue(name) {
  const fromRuntime = runtimeEnv && typeof runtimeEnv[name] === 'string' ? runtimeEnv[name].trim() : '';
  if (fromRuntime) return fromRuntime;
  if (typeof process !== 'undefined' && process.env && typeof process.env[name] === 'string') {
    return process.env[name].trim();
  }
  return '';
}

function readCredentials() {
  const url = getEnvValue('SUPABASE_URL') || getEnvValue('VITE_SUPABASE_URL');
  const secretKey = getEnvValue('SUPABASE_SECRET_KEY');
  return { url, secretKey };
}

export function tryGetSupabaseClient() {
  const { url, secretKey } = readCredentials();
  if (!url || !secretKey) {
    return null;
  }

  const signature = `${url}:${secretKey.slice(0, 8)}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = createClient(url, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
    cachedSignature = signature;
  }

  return cachedClient;
}

export const supabase = tryGetSupabaseClient();

export function getSupabaseClient() {
  const client = tryGetSupabaseClient();
  if (!client) {
    if (requireSupabaseRuntime || getEnvValue('REQUIRE_SUPABASE') === 'true') {
      throw new ApiError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Database connection is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY in Cloudflare Worker Settings > Variables and Secrets (not Build variables).'
      );
    }
    if (!loggedMockNotice) {
      loggedMockNotice = true;
      console.warn('[EventHub] Supabase credentials not set — using in-memory demo store.');
    }
    return mockSupabaseClient;
  }
  return client;
}

