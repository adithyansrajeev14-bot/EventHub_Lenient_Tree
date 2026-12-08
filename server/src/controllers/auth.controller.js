import { sendSuccess } from '../utils/response.js';

export function getMe(req, res) {
  return sendSuccess(res, req.user, 200, null);
}
