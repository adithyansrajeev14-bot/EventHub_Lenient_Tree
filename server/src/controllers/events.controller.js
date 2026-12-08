import { getSupabaseClient } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

async function getSeatsTakenMap(supabase, eventIds) {
  const counts = new Map();
  if (eventIds.length === 0) return counts;

  const { data, error } = await supabase
    .from('enrollments')
    .select('event_id')
    .in('event_id', eventIds)
    .in('status', ['registered', 'attended']);

  if (error) {
    throw new ApiError(500, 'ENROLLMENT_COUNT_FAILED', 'Could not compute seat counts.');
  }

  for (const row of data || []) {
    counts.set(row.event_id, (counts.get(row.event_id) || 0) + 1);
  }
  return counts;
}

export async function listEvents(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const {
      search = '',
      category = 'all',
      date = 'all',
      status = 'all',
      department = 'All',
      page = 1,
      limit = 12,
    } = req.validated?.query ?? {};

    const isAdmin = req.user?.role === 'admin';

    let query = supabase
      .from('events')
      .select(
        'id, title, description, category, department, venue, start_at, end_at, registration_deadline, capacity, status, banner_url, created_by, created_at, updated_at'
      )
      .order('start_at', { ascending: true });

    if (!isAdmin) {
      query = query.neq('status', 'draft');
    } else if (status !== 'all') {
      query = query.eq('status', status);
    }

    if (category !== 'all') {
      query = query.eq('category', category);
    }
    if (department !== 'All') {
      query = query.eq('department', department);
    }
    if (search) {
      const escapedSearch = search.replace(/[\\%_]/g, '\\$&');
      query = query.ilike('title', `%${escapedSearch}%`);
    }

    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    if (date === 'this-week') {
      query = query
        .gte('start_at', now.toISOString())
        .lte('start_at', nextWeek.toISOString());
    } else if (date === 'later') {
      query = query.gt('start_at', nextWeek.toISOString());
    } else if (date === 'past') {
      query = query.lt('start_at', now.toISOString());
    }

    const { data: allRows, error } = await query;
    if (error) {
      throw new ApiError(500, 'EVENTS_FETCH_FAILED', 'Could not fetch events.');
    }

    const rows = allRows || [];
    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * limit;
    const pagedRows = rows.slice(offset, offset + limit);

    const eventIds = pagedRows.map((e) => e.id);
    const seatsMap = await getSeatsTakenMap(supabase, eventIds);

    let myEnrollmentsMap = new Map();
    if (req.user && eventIds.length > 0) {
      const { data: myEnr, error: myEnrErr } = await supabase
        .from('enrollments')
        .select('id, event_id, status, enrolled_at')
        .eq('student_id', req.user.id)
        .in('event_id', eventIds);

      if (myEnrErr) {
        throw new ApiError(500, 'ENROLLMENT_FETCH_FAILED', 'Could not load your enrollment status.');
      }

      for (const row of myEnr || []) {
        myEnrollmentsMap.set(row.event_id, row);
      }
    }

    const enriched = pagedRows.map((ev) => ({
      ...ev,
      seats_taken: seatsMap.get(ev.id) || 0,
      my_enrollment: myEnrollmentsMap.get(ev.id) || null,
    }));

    return sendSuccess(res, enriched, 200, {
      total,
      page: safePage,
      limit,
      totalPages,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;
    const isAdmin = req.user?.role === 'admin';

    const { data: event, error } = await supabase
      .from('events')
      .select(
        'id, title, description, category, department, venue, start_at, end_at, registration_deadline, capacity, status, banner_url, created_by, created_at, updated_at'
      )
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new ApiError(500, 'EVENT_FETCH_FAILED', 'Could not load event.');
    }
    if (!event || (!isAdmin && event.status === 'draft')) {
      throw new ApiError(404, 'EVENT_NOT_FOUND', 'Event not found.');
    }

    const seatsMap = await getSeatsTakenMap(supabase, [event.id]);

    let myEnrollment = null;
    if (req.user) {
      const { data: enr, error: enrErr } = await supabase
        .from('enrollments')
        .select('id, event_id, status, enrolled_at')
        .eq('event_id', event.id)
        .eq('student_id', req.user.id)
        .maybeSingle();

      if (enrErr) {
        throw new ApiError(500, 'ENROLLMENT_FETCH_FAILED', 'Could not load your enrollment status.');
      }
      myEnrollment = enr || null;
    }

    return sendSuccess(
      res,
      {
        ...event,
        seats_taken: seatsMap.get(event.id) || 0,
        my_enrollment: myEnrollment,
      },
      200,
      null
    );
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const payload = req.validated.body;

    const { data, error } = await supabase
      .from('events')
      .insert({
        ...payload,
        banner_url: payload.banner_url || null,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (error || !data) {
      throw new ApiError(500, 'EVENT_CREATE_FAILED', 'Could not create event.');
    }

    return sendSuccess(res, { ...data, seats_taken: 0 }, 201, null);
  } catch (err) {
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;
    const payload = req.validated.body;

    const seatsMapBefore = await getSeatsTakenMap(supabase, [id]);
    const currentSeatsTaken = seatsMapBefore.get(id) || 0;
    if (payload.capacity < currentSeatsTaken) {
      throw new ApiError(
        409,
        'CAPACITY_BELOW_ENROLLED',
        `Capacity cannot be lower than the ${currentSeatsTaken} currently enrolled seats.`
      );
    }

    const { data, error } = await supabase
      .from('events')
      .update({
        ...payload,
        banner_url: payload.banner_url || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      throw new ApiError(500, 'EVENT_UPDATE_FAILED', 'Could not update event.');
    }
    if (!data) {
      throw new ApiError(404, 'EVENT_NOT_FOUND', 'Event not found.');
    }

    return sendSuccess(
      res,
      { ...data, seats_taken: currentSeatsTaken },
      200,
      null
    );
  } catch (err) {
    return next(err);
  }
}

export async function updateEventStatus(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;
    const { status } = req.validated.body;

    const { data, error } = await supabase
      .from('events')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      throw new ApiError(500, 'EVENT_STATUS_FAILED', 'Could not update event status.');
    }
    if (!data) {
      throw new ApiError(404, 'EVENT_NOT_FOUND', 'Event not found.');
    }

    const seatsMap = await getSeatsTakenMap(supabase, [data.id]);
    return sendSuccess(
      res,
      { ...data, seats_taken: seatsMap.get(data.id) || 0 },
      200,
      null
    );
  } catch (err) {
    return next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;

    const { data: event, error: findErr } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', id)
      .maybeSingle();

    if (findErr) {
      throw new ApiError(500, 'EVENT_FETCH_FAILED', 'Could not check event.');
    }
    if (!event) {
      throw new ApiError(404, 'EVENT_NOT_FOUND', 'Event not found.');
    }

    const { count, error: countErr } = await supabase
      .from('enrollments')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', id);

    if (countErr) {
      throw new ApiError(500, 'ENROLLMENT_CHECK_FAILED', 'Could not verify event enrollments.');
    }

    if ((count || 0) > 0) {
      throw new ApiError(
        409,
        'EVENT_HAS_ENROLLMENTS',
        'This event has existing enrollments. Cancel the event instead of deleting it.'
      );
    }

    const { error: deleteErr } = await supabase.from('events').delete().eq('id', id);
    if (deleteErr) {
      throw new ApiError(500, 'EVENT_DELETE_FAILED', 'Could not delete event.');
    }

    return sendSuccess(res, { id, deleted: true }, 200, null);
  } catch (err) {
    return next(err);
  }
}

export async function getEventParticipants(req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const { id } = req.validated.params;

    const { data: event, error: evErr } = await supabase
      .from('events')
      .select('id, title, start_at, venue, capacity, status')
      .eq('id', id)
      .maybeSingle();

    if (evErr) {
      throw new ApiError(500, 'EVENT_FETCH_FAILED', 'Could not load event.');
    }
    if (!event) {
      throw new ApiError(404, 'EVENT_NOT_FOUND', 'Event not found.');
    }

    const { data: rows, error: listErr } = await supabase
      .from('enrollments')
      .select(
        `
        id,
        event_id,
        student_id,
        status,
        enrolled_at,
        student:profiles!enrollments_student_id_fkey (
          id,
          name,
          email,
          register_number,
          department,
          year,
          phone,
          is_active
        )
      `
      )
      .eq('event_id', id)
      .order('enrolled_at', { ascending: true });

    if (listErr) {
      throw new ApiError(500, 'PARTICIPANTS_FETCH_FAILED', 'Could not load event participants.');
    }

    return sendSuccess(
      res,
      {
        event,
        participants: rows || [],
      },
      200,
      { total: (rows || []).length }
    );
  } catch (err) {
    return next(err);
  }
}
