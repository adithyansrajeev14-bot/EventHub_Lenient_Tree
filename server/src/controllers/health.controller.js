import { getEnvValue, tryGetSupabaseClient } from '../config/supabase.js';
import { sendSuccess } from '../utils/response.js';

function hasSuspiciousSupabaseUrl() {
  const raw = getEnvValue('SUPABASE_URL') || getEnvValue('VITE_SUPABASE_URL');
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.hostname === 'supabase.com' || parsed.pathname.includes('/dashboard')) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function classifySupabaseError(error, status, isAdminKeyValid) {
  const code = String(error?.code || '');
  const message = String(error?.message || '').toLowerCase();

  if (isAdminKeyValid === false) {
    return 'invalid_credentials';
  }

  if (
    status === 404 ||
    code === '42P01' ||
    code === 'PGRST205' ||
    message.includes('schema cache') ||
    message.includes('does not exist')
  ) {
    return 'schema_missing';
  }

  if (
    code === '42501' ||
    (isAdminKeyValid === true && (status === 403 || message.includes('permission denied')))
  ) {
    return 'permission_denied';
  }

  if (
    status === 401 ||
    status === 403 ||
    code === 'PGRST301' ||
    message.includes('invalid api key') ||
    message.includes('jwt') ||
    message.includes('unauthorized') ||
    message.includes('forbidden')
  ) {
    return 'invalid_credentials';
  }

  if (hasSuspiciousSupabaseUrl()) {
    return 'invalid_url';
  }

  return 'unreachable';
}

export async function getHealth(_req, res) {
  const client = tryGetSupabaseClient();
  let database = 'not_configured';
  let httpStatus;
  let errorCode;
  let adminKeyValid = null;

  if (client) {
    if (hasSuspiciousSupabaseUrl()) {
      database = 'invalid_url';
    } else {
      try {
        const [{ error: adminErr }, { error, status }] = await Promise.all([
          client.auth.admin.listUsers({ page: 1, perPage: 1 }),
          client.from('profiles').select('id').limit(1),
        ]);
        adminKeyValid = !adminErr;
        httpStatus = status;
        errorCode = error?.code ? String(error.code) : undefined;
        database = error
          ? classifySupabaseError(error, status, adminKeyValid)
          : 'connected';
      } catch {
        database = 'unreachable';
      }
    }
  }

  return sendSuccess(
    res,
    {
      status: 'ok',
      service: 'eventhub-api',
      configured: Boolean(client),
      database,
      ...(adminKeyValid !== null ? { adminKeyValid } : {}),
      ...(httpStatus ? { httpStatus } : {}),
      ...(errorCode ? { errorCode } : {}),
      uptimeSeconds:
        typeof process !== 'undefined' && typeof process.uptime === 'function'
          ? Math.floor(process.uptime())
          : 0,
    },
    200,
    {
      timestamp: new Date().toISOString(),
    }
  );
}




