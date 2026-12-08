import { createClient } from '@supabase/supabase-js';
import { ApiError } from '../utils/ApiError.js';

let cachedClient = null;
let cachedSignature = '';

function readCredentials() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const secretKey = (process.env.SUPABASE_SECRET_KEY || '').trim();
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
    throw new ApiError(
      503,
      'DATABASE_NOT_CONFIGURED',
      'Database connection is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in your environment.'
    );
  }
  return client;
}

