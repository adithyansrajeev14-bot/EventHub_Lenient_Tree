import { createClient } from '@supabase/supabase-js';
import { mockSupabaseClient } from '../mock/mockSupabase.js';
import { ApiError } from '../utils/ApiError.js';

let cachedClient = null;
let cachedSignature = '';
let loggedMockNotice = false;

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
    if (process.env.REQUIRE_SUPABASE === 'true') {
      throw new ApiError(
        503,
        'DATABASE_NOT_CONFIGURED',
        'Database connection is not configured. Add SUPABASE_URL and SUPABASE_SECRET_KEY to Worker Runtime Variables and Secrets.'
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

