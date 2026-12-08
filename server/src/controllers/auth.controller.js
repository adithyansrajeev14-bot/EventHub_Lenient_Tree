import { tryGetSupabaseClient } from '../config/supabase.js';
import {
  createDemoToken,
  registerDemoStudent,
  verifyDemoCredentials,
} from '../mock/mockSupabase.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

export function getMe(req, res) {
  return sendSuccess(res, req.user, 200, null);
}

export function demoLogin(req, res, next) {
  try {
    if (tryGetSupabaseClient()) {
      throw new ApiError(400, 'DEMO_AUTH_DISABLED', 'Use Supabase authentication.');
    }
    const { email, password } = req.body || {};
    if (!email || !password) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Email and password are required.');
    }
    const match = verifyDemoCredentials(email, password);
    if (!match) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    if (match.profile.is_active === false) {
      throw new ApiError(
        403,
        'ACCOUNT_INACTIVE',
        'Your account has been deactivated. Contact an administrator.'
      );
    }
    return sendSuccess(
      res,
      {
        token: createDemoToken(match.profile.id),
        user: match.profile,
      },
      200,
      null
    );
  } catch (err) {
    return next(err);
  }
}

export function demoRegister(req, res, next) {
  try {
    if (tryGetSupabaseClient()) {
      throw new ApiError(400, 'DEMO_AUTH_DISABLED', 'Use Supabase authentication.');
    }
    const { fullName, email, password, registerNumber, department, year, phone } = req.body || {};
    if (!fullName || !email || !password) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Full name, email, and password are required.');
    }
    const result = registerDemoStudent({
      fullName,
      email,
      password,
      registerNumber,
      department,
      year,
      phone,
    });
    if (result.error) {
      throw new ApiError(409, 'REGISTRATION_FAILED', result.error);
    }
    return sendSuccess(
      res,
      {
        token: result.token,
        user: result.profile,
      },
      201,
      null
    );
  } catch (err) {
    return next(err);
  }
}
