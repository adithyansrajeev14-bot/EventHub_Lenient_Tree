import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, CalendarDays, CheckCircle2, Plus, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchAdminStats, type AdminStatsResponse } from '../../api/eventsApi';
import { EmptyState } from '../../components/EmptyState';
import { Loader } from '../../components/Loader';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCategory, isLowSeats } from '../../lib/formatters';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load dashboard metrics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted">Admin Desk</p>
          <h1 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Operations overview
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/events"
            className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper-card px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
          >
            All events
          </Link>
          <Link
            to="/admin/students"
            className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper-card px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
          >
            Students
          </Link>
          <Link
            to="/admin/events/new"
            className="inline-flex h-11 items-center gap-1.5 rounded-[6px] bg-accent-fill px-4 text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            New event
          </Link>
        </div>
      </div>

      <section className="mt-5">
        {loading ? (
          <Loader variant="stat" count={4} />
        ) : stats ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total students"
              value={stats.totalStudents}
              hint="Across CSE, ECE, EEE, ME, CE"
              icon={Users}
            />
            <StatCard
              label="Total events"
              value={stats.totalEvents}
              hint="Published, draft, completed, cancelled"
              icon={CalendarDays}
            />
            <StatCard
              label="Upcoming events"
              value={stats.upcomingEvents}
              hint="Open on notice board"
              icon={CalendarClock}
              tone="brand"
            />
            <StatCard
              label="Enrollments this week"
              value={stats.enrollmentsThisWeek}
              hint="Active registrations in past 7 days"
              icon={CheckCircle2}
              tone="default"
            />
          </div>
        ) : null}
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Next 5 upcoming events</h2>
          <Link to="/admin/events" className="inline-flex min-h-[44px] items-center text-xs font-medium text-brand hover:underline">
            Manage all events
          </Link>
        </div>

        {loading ? (
          <Loader variant="table" count={5} columns={4} />
        ) : error ? (
          <EmptyState
            title="Could not load overview"
            description={error}
            actionLabel="Retry"
            onAction={loadOverview}
          />
        ) : !stats || stats.nextUpcoming.length === 0 ? (
          <EmptyState
            title="No upcoming events scheduled"
            description="Create a new event to publish it to the student notice board."
            actionLabel="New event"
            onAction={() => navigate('/admin/events/new')}
          />
        ) : (
          <div className="divide-y divide-line rounded-[6px] border border-line bg-paper-card">
            {stats.nextUpcoming.map((ev) => {
              const pct =
                ev.capacity > 0
                  ? Math.min(100, Math.round((ev.enrolledCount / ev.capacity) * 100))
                  : 0;
              const urgent = isLowSeats(ev) || pct >= 100;

              return (
                <div
                  key={ev.id}
                  className="grid items-center gap-4 px-4 py-3.5 sm:grid-cols-12"
                >
                  <div className="min-w-0 sm:col-span-5">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/events/${ev.id}/participants`}
                        className="truncate text-sm font-medium text-ink hover:text-brand"
                      >
                        {ev.title}
                      </Link>
                      {ev.status === 'draft' ? <StatusBadge status="draft" /> : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatCategory(ev.category)} · {ev.venue}
                    </p>
                  </div>

                  <div className="text-xs tabular-nums text-ink-secondary sm:col-span-3">
                    {ev.dateLabel}
                  </div>

                  <div className="sm:col-span-3">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className={urgent ? 'font-medium text-accent' : 'text-ink-secondary'}>
                        {ev.enrolledCount} / {ev.capacity}
                      </span>
                      <span className="text-muted">{pct}%</span>
                    </div>
                    <div
                      className="mt-1.5 h-1.5 w-full overflow-hidden rounded-[4px] bg-paper-subtle"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${ev.title} seats filled`}
                    >
                      <div
                        className={`h-full rounded-[4px] ${urgent ? 'bg-accent' : 'bg-brand'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 sm:col-span-1">
                    <Link
                      to={`/admin/events/${ev.id}/edit`}
                      className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-muted hover:text-ink whitespace-nowrap"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
