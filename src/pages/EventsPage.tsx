import { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  cancelEnrollment,
  enrollInEvent,
  fetchEvents,
} from '../api/eventsApi';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { FilterBar } from '../components/FilterBar';
import { Loader } from '../components/Loader';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ALL_CATEGORIES, DATE_FILTER_OPTIONS } from '../lib/formatters';
import type { EventItem, PaginationMeta } from '../lib/types';

const PAGE_SIZE = 6;

export function EventsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [titleSearch, setTitleSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<EventItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchEvents({
        search: titleSearch.trim() || undefined,
        category,
        date: dateFilter,
        page,
        limit: PAGE_SIZE,
      });
      setEvents(result.events);
      setMeta(result.meta);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load campus events. Refresh to try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [titleSearch, category, dateFilter, page, user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setPage(1);
  }, [titleSearch, category, dateFilter]);

  const hasActiveFilters =
    titleSearch.trim() !== '' || category !== 'all' || dateFilter !== 'all';

  const handleResetFilters = () => {
    setTitleSearch('');
    setCategory('all');
    setDateFilter('all');
  };

  const handleEnroll = async (event: EventItem) => {
    if (!user) {
      toast.info('Sign in with your college account to enroll.');
      navigate('/login', { state: { from: `/events/${event.id}` } });
      return;
    }
    setBusyEventId(event.id);
    try {
      const result = await enrollInEvent(event.id);
      setEvents((prev) =>
        prev.map((e) =>
          e.id === event.id
            ? {
                ...e,
                enrolledCount: result.seatsTaken,
                myEnrollment: result.enrollment,
              }
            : e
        )
      );
      toast.success(
        `You're enrolled in ${event.title}`,
        `${event.dateLabel} · ${event.venue}`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not complete enrollment. Try again.'
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget?.myEnrollment) return;
    setBusyEventId(cancelTarget.id);
    try {
      const cancelled = await cancelEnrollment(cancelTarget.myEnrollment.id);
      setEvents((prev) =>
        prev.map((e) =>
          e.id === cancelTarget.id
            ? {
                ...e,
                enrolledCount: Math.max(0, e.enrolledCount - 1),
                myEnrollment: cancelled,
              }
            : e
        )
      );
      toast.info(`Enrollment cancelled for ${cancelTarget.title}`);
      setCancelTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not cancel enrollment. Try again.'
      );
    } finally {
      setBusyEventId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="max-w-2xl">
        <p className="text-xs font-medium text-muted">Semester Notice Board · IST</p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Campus events
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
          Workshops, hackathons, seminars, cultural evenings, and department sports open for
          registration.
        </p>
      </header>

      <section className="mt-8 flex flex-col gap-3 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <SearchBar
          value={titleSearch}
          onChange={setTitleSearch}
          placeholder="Search events by title..."
          label="Search events by title"
          className="w-full lg:max-w-sm"
        />
        <FilterBar
          hasActiveFilters={hasActiveFilters}
          onReset={handleResetFilters}
          groups={[
            {
              id: 'category',
              label: 'Category',
              value: category,
              onChange: setCategory,
              options: ALL_CATEGORIES,
            },
            {
              id: 'date',
              label: 'Date',
              value: dateFilter,
              onChange: setDateFilter,
              options: DATE_FILTER_OPTIONS,
            },
          ]}
        />
      </section>

      <section className="mt-7">
        {loading ? (
          <Loader variant="card" count={6} />
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-[6px] border border-line bg-paper-card p-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-ink">Unable to load events</p>
                <p className="mt-0.5 text-sm text-muted">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper px-4 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
            >
              Retry
            </button>
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title="No events match your filters"
            description="Try searching with a different title or switching the category and date filters."
            actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const status =
                  event.myEnrollment && event.myEnrollment.status !== 'cancelled'
                    ? event.myEnrollment.status
                    : undefined;
                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    enrollmentStatus={status}
                    busy={busyEventId === event.id}
                    onEnroll={handleEnroll}
                    onCancelEnrollment={(ev) => setCancelTarget(ev)}
                  />
                );
              })}
            </div>

            <Pagination
              className="mt-8"
              currentPage={meta.page}
              totalItems={meta.total}
              pageSize={meta.limit}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel enrollment?"
        description={
          cancelTarget
            ? `Your seat for "${cancelTarget.title}" will be released to other students.`
            : ''
        }
        confirmLabel="Cancel enrollment"
        cancelLabel="Keep seat"
        tone="danger"
        loading={Boolean(cancelTarget && busyEventId === cancelTarget.id)}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
