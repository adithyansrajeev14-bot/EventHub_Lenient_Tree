import { getSupabaseClient } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

const PROFILE_COLUMNS =
  'id, role, name, email, register_number, department, year, phone, is_active, created_at, updated_at';

async function resolveUserFromToken(token) {
  const supabase = getSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData?.user) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Invalid or expired authentication token.');
  }

  let { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', authData.user.id)
    .maybeSingle();

  if (profileError) {
    throw new ApiError(500, 'PROFILE_FETCH_FAILED', 'Could not load user profile.');
  }

  // Ensure newly signed-up Supabase Auth users have a profile row even if no DB trigger is installed.
  if (!profile) {
    const meta = authData.user.user_metadata || {};
    const fallbackName =
      meta.full_name ||
      meta.name ||
      (authData.user.email ? authData.user.email.split('@')[0] : 'Student');

    const allowedDepartments = new Set(['CSE', 'ECE', 'EEE', 'ME', 'CE']);
    const department = allowedDepartments.has(meta.department) ? meta.department : 'CSE';
    const parsedYear = Number(meta.year);
    const year =
      Number.isInteger(parsedYear) && parsedYear >= 1 && parsedYear <= 4 ? parsedYear : null;
    const rawRegNo =
      typeof meta.register_number === 'string' && meta.register_number.trim()
        ? meta.register_number.trim().toUpperCase()
        : null;
    const phone =
      typeof meta.phone === 'string' && meta.phone.trim() ? meta.phone.trim() : null;

    let registerNumber = null;
    if (rawRegNo) {
      const { data: existingReg } = await supabase
        .from('profiles')
        .select('id')
        .eq('register_number', rawRegNo)
        .maybeSingle();
      if (!existingReg) {
        registerNumber = rawRegNo;
      }
    }

    const { data: created, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        role: 'student',
        name: String(fallbackName).trim(),
        email: authData.user.email,
        register_number: registerNumber,
        department,
        year,
        phone,
        is_active: true,
      })
      .select(PROFILE_COLUMNS)
      .single();

    if (insertError || !created) {
      throw new ApiError(500, 'PROFILE_CREATE_FAILED', 'Could not initialize user profile.');
    }
    profile = created;
  }

  if (profile.is_active === false) {
    throw new ApiError(
      403,
      'ACCOUNT_INACTIVE',
      'Your account has been deactivated. Contact an administrator.'
    );
  }

  return { profile, authUser: authData.user };
}

export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== 'string') {
      throw new ApiError(401, 'UNAUTHORIZED', 'Missing Authorization Bearer token.');
    }

    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    if (!match || !match[1]) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Invalid Authorization header format.');
    }

    const { profile, authUser } = await resolveUserFromToken(match[1].trim());
    req.user = profile;
    req.authUser = authUser;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== 'string') {
      req.user = null;
      return next();
    }

    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    if (!match || !match[1]) {
      req.user = null;
      return next();
    }

    const { profile, authUser } = await resolveUserFromToken(match[1].trim());
    req.user = profile;
    req.authUser = authUser;
    return next();
  } catch (_err) {
    req.user = null;
    return next();
  }
}
