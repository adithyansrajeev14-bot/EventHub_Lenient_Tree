import { tryGetSupabaseClient } from '../config/supabase.js';
import { sendSuccess } from '../utils/response.js';

export async function getHealth(_req, res) {
  const client = tryGetSupabaseClient();
  let database = 'not_configured';

  if (client) {
    try {
      const { error } = await client
        .from('profiles')
        .select('id', { count: 'exact', head: true });
      database = error ? 'unreachable' : 'connected';
    } catch {
      database = 'unreachable';
    }
  }

  return sendSuccess(
    res,
    {
      status: 'ok',
      service: 'eventhub-api',
      configured: Boolean(client),
      database,
      uptimeSeconds: Math.floor(process.uptime()),
    },
    200,
    {
      timestamp: new Date().toISOString(),
    }
  );
}

