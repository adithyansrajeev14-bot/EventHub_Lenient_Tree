import { getSupabaseClient } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

export async function listMyEnrollments(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const statusFilter = req.validated?.query?.status;

    let query = supabase
      .from('enrollments')
      .select(
        `
        id,
        event_id,
        student_id,
        status,
        enrolled_at,
        updated_at,
        event:events!enrollments_event_id_fkey (
          id,
          title,
          category,
          department,
          venue,
          start_at,
          end_at,
          registration_deadline,
          capacity,
          status
        )
      `
      )
      .eq('student_id', req.user.id)
      .order('enrolled_at', { ascending: false });

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;

    if (error) {
      throw new ApiError(500, 'ENROLLMENTS_FETCH_FAILED', 'Could not load your enrollments.');
    }

    return sendSuccess(res, data || [], 200, { total: (data || []).length });
  } catch (err) {
    return next(err);
  }
}

export async function enrollInEvent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const eventId = req.validated?.body?.event_id || req.validated?.params?.id;

    const { data: event, error: evErr } = await supabase
      .from('events')
      .select('id, title, capacity, status, start_at, registration_deadline')
      .eq('id', eventId)
      .maybeSingle();

    if (evErr) {
      throw new ApiError(500, 'EVENT_FETCH_FAILED', 'Could not look up event.');
    }
    if (!event) {
      throw new ApiError(404, 'EVENT_NOT_FOUND', 'Event not found.');
    }

    const now = Date.now();
    const startMs = new Date(event.start_at).getTime();
    const deadlineMs = new Date(event.registration_deadline).getTime();

    if (event.status !== 'published') {
      throw new ApiError(
        409,
        'REGISTRATION_CLOSED',
        event.status === 'cancelled'
          ? 'This event has been cancelled.'
          : 'Registration is not open for this event.'
      );
    }

    if (now >= startMs || now > deadlineMs) {
      throw new ApiError(
        409,
        'REGISTRATION_CLOSED',
        'Registration deadline for this event has passed.'
      );
    }

    const { data: existing, error: existingErr } = await supabase
      .from('enrollments')
      .select('id, status')
      .eq('event_id', eventId)
      .eq('student_id', req.user.id)
      .maybeSingle();

    if (existingErr) {
      throw new ApiError(500, 'ENROLLMENT_CHECK_FAILED', 'Could not check enrollment status.');
    }

    if (existing && (existing.status === 'registered' || existing.status === 'attended')) {
      throw new ApiError(409, 'ALREADY_ENROLLED', 'You are already enrolled in this event.');
    }

    const { count: seatsTaken, error: countErr } = await supabase
      .from('enrollments')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .in('status', ['registered', 'attended']);

    if (countErr) {
      throw new ApiError(500, 'SEAT_COUNT_FAILED', 'Could not check available seats.');
    }

    if ((seatsTaken || 0) >= event.capacity) {
      throw new ApiError(409, 'EVENT_FULL', 'This event is full. Try another one.');
    }

    let savedEnrollment;
    if (existing && existing.status === 'cancelled') {
      const { data: reactivated, error: reactivateErr } = await supabase
        .from('enrollments')
        .update({
          status: 'registered',
          enrolled_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single();

      if (reactivateErr || !reactivated) {
        throw new ApiError(500, 'ENROLL_FAILED', 'Could not restore enrollment.');
      }
      savedEnrollment = reactivated;
    } else {
      const { data: created, error: createErr } = await supabase
        .from('enrollments')
        .insert({
          event_id: eventId,
          student_id: req.user.id,
          status: 'registered',
        })
        .select()
        .single();

      if (createErr || !created) {
        throw new ApiError(500, 'ENROLL_FAILED', 'Could not complete enrollment.');
      }
      savedEnrollment = created;
    }

    return sendSuccess(
      res,
      {
        enrollment: savedEnrollment,
        seats_taken: (seatsTaken || 0) + 1,
      },
      201,
      null
    );
  } catch (err) {
    return next(err);
  }
}

export async function cancelEnrollment(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;

    const { data: enrollment, error: findErr } = await supabase
      .from('enrollments')
      .select(
        `
        id,
        event_id,
        student_id,
        status,
        event:events!enrollments_event_id_fkey (
          id,
          title,
          status,
          start_at
        )
      `
      )
      .eq('id', id)
      .maybeSingle();

    if (findErr) {
      throw new ApiError(500, 'ENROLLMENT_FETCH_FAILED', 'Could not load enrollment.');
    }
    if (!enrollment) {
      throw new ApiError(404, 'ENROLLMENT_NOT_FOUND', 'Enrollment not found.');
    }

    if (enrollment.student_id !== req.user.id && req.user.role !== 'admin') {
      throw new ApiError(403, 'FORBIDDEN', 'You can only cancel your own enrollment.');
    }

    if (enrollment.status === 'cancelled') {
      throw new ApiError(409, 'ALREADY_CANCELLED', 'This enrollment is already cancelled.');
    }

    if (enrollment.status === 'attended') {
      throw new ApiError(
        409,
        'ALREADY_ATTENDED',
        'Cannot cancel an event you have already attended.'
      );
    }

    const startMs = new Date(enrollment.event?.start_at).getTime();
    if (
      enrollment.event?.status === 'completed' ||
      (!Number.isNaN(startMs) && Date.now() >= startMs)
    ) {
      throw new ApiError(
        409,
        'CANCELLATION_CLOSED',
        'Enrollments can only be cancelled before the event starts.'
      );
    }

    const { data: updated, error: updateErr } = await supabase
      .from('enrollments')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (updateErr || !updated) {
      throw new ApiError(500, 'CANCEL_FAILED', 'Could not cancel enrollment.');
    }

    return sendSuccess(res, updated, 200, null);
  } catch (err) {
    return next(err);
  }
}

export async function updateAttendance(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;

    const { data: current, error: findErr } = await supabase
      .from('enrollments')
      .select('id, status')
      .eq('id', id)
      .maybeSingle();

    if (findErr) {
      throw new ApiError(500, 'ENROLLMENT_FETCH_FAILED', 'Could not load enrollment.');
    }
    if (!current) {
      throw new ApiError(404, 'ENROLLMENT_NOT_FOUND', 'Enrollment not found.');
    }

    if (current.status === 'cancelled') {
      throw new ApiError(
        409,
        'ENROLLMENT_CANCELLED',
        'Cannot mark attendance on a cancelled enrollment.'
      );
    }

    const requestedStatus = req.validated?.body?.status;
    const nextStatus =
      requestedStatus || (current.status === 'attended' ? 'registered' : 'attended');

    const { data: updated, error: updateErr } = await supabase
      .from('enrollments')
      .update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (updateErr || !updated) {
      throw new ApiError(500, 'ATTENDANCE_UPDATE_FAILED', 'Could not update attendance.');
    }

    return sendSuccess(res, updated, 200, null);
  } catch (err) {
    return next(err);
  }
}
