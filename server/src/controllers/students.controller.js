import { getSupabaseClient } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

export async function listStudents(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const {
      search = '',
      department = 'All',
      year = 'all',
      page = 1,
      limit = 10,
    } = req.validated?.query ?? {};

    let query = supabase
      .from('profiles')
      .select('id, role, name, email, register_number, department, year, phone, is_active, created_at, updated_at')
      .eq('role', 'student')
      .order('register_number', { ascending: true, nullsFirst: false });

    if (department !== 'All') {
      query = query.eq('department', department);
    }

    if (year !== 'all') {
      const yearMap = {
        '1': 1,
        '2': 2,
        '3': 3,
        '4': 4,
        '1st Year': 1,
        '2nd Year': 2,
        '3rd Year': 3,
        '4th Year': 4,
      };
      if (yearMap[year]) {
        query = query.eq('year', yearMap[year]);
      }
    }

    const { data: allStudents, error } = await query;
    if (error) {
      throw new ApiError(500, 'STUDENTS_FETCH_FAILED', 'Could not load students.');
    }

    const q = search.trim().toLowerCase();
    const filtered = (allStudents || []).filter((s) => {
      if (!q) return true;
      const hay = `${s.name || ''} ${s.register_number || ''} ${s.email || ''}`.toLowerCase();
      return hay.includes(q);
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * limit;
    const paged = filtered.slice(offset, offset + limit);

    return sendSuccess(res, paged, 200, {
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getStudentById(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;

    if (req.user.role !== 'admin' && req.user.id !== id) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to view this student.');
    }

    const { data: student, error } = await supabase
      .from('profiles')
      .select('id, role, name, email, register_number, department, year, phone, is_active, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new ApiError(500, 'STUDENT_FETCH_FAILED', 'Could not load student profile.');
    }
    if (!student) {
      throw new ApiError(404, 'STUDENT_NOT_FOUND', 'Student not found.');
    }

    const { data: enrollments, error: enrErr } = await supabase
      .from('enrollments')
      .select(
        `
        id,
        event_id,
        status,
        enrolled_at,
        event:events!enrollments_event_id_fkey (
          id,
          title,
          category,
          venue,
          start_at,
          status
        )
      `
      )
      .eq('student_id', id)
      .order('enrolled_at', { ascending: false });

    if (enrErr) {
      throw new ApiError(500, 'HISTORY_FETCH_FAILED', 'Could not load student enrollment history.');
    }

    return sendSuccess(
      res,
      {
        student,
        enrollments: enrollments || [],
      },
      200,
      null
    );
  } catch (err) {
    return next(err);
  }
}

export async function createStudent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const body = req.validated.body;
    const name = (body.name || body.full_name).trim();
    const registerNumber = (body.register_number || body.register_no).trim().toUpperCase();
    const email = body.email.trim().toLowerCase();

    const { data: existingEmail, error: emailCheckErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (emailCheckErr) {
      throw new ApiError(500, 'STUDENT_CHECK_FAILED', 'Could not verify student email.');
    }
    if (existingEmail) {
      throw new ApiError(
        409,
        'EMAIL_EXISTS',
        'A student account with this email already exists.'
      );
    }

    const { data: existingReg, error: regCheckErr } = await supabase
      .from('profiles')
      .select('id')
      .eq('register_number', registerNumber)
      .maybeSingle();

    if (regCheckErr) {
      throw new ApiError(500, 'STUDENT_CHECK_FAILED', 'Could not verify register number.');
    }
    if (existingReg) {
      throw new ApiError(
        409,
        'REGISTER_NUMBER_EXISTS',
        `A student with register number ${registerNumber} already exists.`
      );
    }

    const { data: authCreated, error: authErr } = await supabase.auth.admin.createUser({
      email,
      password: body.password || 'Password@123',
      email_confirm: true,
      user_metadata: { full_name: name, role: 'student' },
    });

    if (authErr || !authCreated?.user) {
      const isDuplicate =
        authErr?.status === 422 || /already|exists|registered/i.test(authErr?.message || '');
      throw new ApiError(
        isDuplicate ? 409 : 500,
        isDuplicate ? 'EMAIL_EXISTS' : 'STUDENT_CREATE_FAILED',
        isDuplicate
          ? 'A student account with this email already exists.'
          : 'Could not create student account.'
      );
    }

    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .upsert({
        id: authCreated.user.id,
        role: 'student',
        name,
        email,
        register_number: registerNumber,
        department: body.department,
        year: body.year,
        phone: body.phone.trim(),
        is_active: true,
      })
      .select()
      .single();

    if (profErr || !profile) {
      await supabase.auth.admin.deleteUser(authCreated.user.id).catch(() => {});
      if (profErr?.code === '23505') {
        throw new ApiError(
          409,
          'DUPLICATE_VALUE',
          'That register number or email is already assigned to another student.'
        );
      }
      throw new ApiError(500, 'PROFILE_SAVE_FAILED', 'Could not save student profile.');
    }

    return sendSuccess(res, profile, 201, null);
  } catch (err) {
    return next(err);
  }
}

export async function updateStudent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && req.user.id !== id) {
      throw new ApiError(403, 'FORBIDDEN', 'You can only update your own profile.');
    }

    const body = req.validated.body;
    const updates = {
      updated_at: new Date().toISOString(),
    };

    if (body.name || body.full_name) {
      updates.name = (body.name || body.full_name).trim();
    }
    if (body.phone !== undefined) {
      const trimmedPhone = body.phone.trim();
      updates.phone = trimmedPhone === '' ? null : trimmedPhone;
    }
    if (body.department !== undefined) {
      updates.department = body.department;
    }
    if (body.year !== undefined) {
      updates.year = body.year;
    }

    const regValue = body.register_number || body.register_no;
    if (regValue !== undefined) {
      if (isAdmin || !req.user.register_number) {
        updates.register_number = regValue.trim().toUpperCase();
      }
    }

    if (isAdmin) {
      if (body.email !== undefined) {
        updates.email = body.email.trim().toLowerCase();
      }
      if (body.is_active !== undefined) {
        updates.is_active = body.is_active;
      }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      if (error.code === '23505') {
        throw new ApiError(
          409,
          'DUPLICATE_VALUE',
          'That register number or email is already assigned to another student.'
        );
      }
      throw new ApiError(500, 'STUDENT_UPDATE_FAILED', 'Could not update student profile.');
    }
    if (!data) {
      throw new ApiError(404, 'STUDENT_NOT_FOUND', 'Student not found.');
    }

    return sendSuccess(res, data, 200, null);
  } catch (err) {
    return next(err);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;
    const hard = req.validated?.query?.hard === 'true';

    const { data: existing, error: findErr } = await supabase
      .from('profiles')
      .select('id, name, role')
      .eq('id', id)
      .maybeSingle();

    if (findErr) {
      throw new ApiError(500, 'STUDENT_FETCH_FAILED', 'Could not find student.');
    }
    if (!existing) {
      throw new ApiError(404, 'STUDENT_NOT_FOUND', 'Student not found.');
    }

    if (hard) {
      const { error: delEnrErr } = await supabase.from('enrollments').delete().eq('student_id', id);
      if (delEnrErr) {
        throw new ApiError(500, 'STUDENT_DELETE_FAILED', 'Could not remove student enrollments.');
      }
      const { error: delProfileErr } = await supabase.from('profiles').delete().eq('id', id);
      if (delProfileErr) {
        throw new ApiError(500, 'STUDENT_DELETE_FAILED', 'Could not remove student profile.');
      }
      const { error: delAuthErr } = await supabase.auth.admin.deleteUser(id);
      if (delAuthErr) {
        throw new ApiError(500, 'STUDENT_DELETE_FAILED', 'Could not remove student auth account.');
      }
      return sendSuccess(res, { id, deleted: true, hard: true }, 200, null);
    }

    const { data: deactivated, error: softErr } = await supabase
      .from('profiles')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (softErr || !deactivated) {
      throw new ApiError(500, 'DEACTIVATE_FAILED', 'Could not deactivate student.');
    }

    return sendSuccess(res, deactivated, 200, null);
  } catch (err) {
    return next(err);
  }
}
