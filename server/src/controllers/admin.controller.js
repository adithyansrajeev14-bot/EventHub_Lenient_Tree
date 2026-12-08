import { getSupabaseClient } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

export async function getAdminStats(_req, res, next) {
  try {
    const supabase = getSupabaseClient();
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      { count: totalStudents, error: stuErr },
      { data: allEvents, error: evErr },
      { data: activeEnrollments, error: enrErr },
      { count: enrollmentsThisWeek, error: weekErr },
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'student'),
      supabase
        .from('events')
        .select('id, title, category, department, venue, start_at, capacity, status')
        .order('start_at', { ascending: true }),
      supabase
        .from('enrollments')
        .select('event_id')
        .in('status', ['registered', 'attended']),
      supabase
        .from('enrollments')
        .select('id', { count: 'exact', head: true })
        .in('status', ['registered', 'attended'])
        .gte('enrolled_at', weekAgo.toISOString()),
    ]);

    if (stuErr || evErr || enrErr || weekErr) {
      throw new ApiError(500, 'STATS_FETCH_FAILED', 'Could not load dashboard statistics.');
    }

    const events = allEvents || [];
    const seatsMap = new Map();
    for (const row of activeEnrollments || []) {
      seatsMap.set(row.event_id, (seatsMap.get(row.event_id) || 0) + 1);
    }

    const upcomingPublished = events.filter(
      (e) => e.status === 'published' && new Date(e.start_at).getTime() >= now.getTime()
    );

    const nextFiveUpcoming = events
      .filter(
        (e) =>
          e.status !== 'cancelled' &&
          e.status !== 'completed' &&
          new Date(e.start_at).getTime() >= now.getTime()
      )
      .slice(0, 5)
      .map((ev) => ({
        ...ev,
        seats_taken: seatsMap.get(ev.id) || 0,
      }));

    return sendSuccess(
      res,
      {
        total_students: totalStudents || 0,
        total_events: events.length,
        upcoming_events: upcomingPublished.length,
        enrollments_this_week: enrollmentsThisWeek || 0,
        next_upcoming: nextFiveUpcoming,
      },
      200,
      null
    );
  } catch (err) {
    return next(err);
  }
}
