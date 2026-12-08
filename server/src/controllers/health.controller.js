import { sendSuccess } from '../utils/response.js';

export function getHealth(_req, res) {
  return sendSuccess(
    res,
    {
      status: 'ok',
      service: 'eventhub-api',
      uptimeSeconds: Math.floor(process.uptime()),
    },
    200,
    {
      timestamp: new Date().toISOString(),
    }
  );
}
