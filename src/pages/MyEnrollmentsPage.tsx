import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  cancelEnrollment,
  fetchMyEnrollments,
} from '../api/eventsApi';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Enrollment } from '../lib/types';

type EnrollmentTab = 'upcoming' | 'past';

export function MyEnrollmentsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<EnrollmentTab>('upcoming');
  const [rows, setRows] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Enrollment | null>(null);
  const [busy, setBusy] = useState(false);

  const loadEnrollments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const enrollments = await fetchMyEnrollments();
      setRows(enrollments);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load your enrollments. Refresh to try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const upcomingRows = useMemo(
    () =>
      rows.filter(
        (r) =>
          !r.event?.isPast &&
          r.status !== 'attended' &&
          r.status !== 'cancelled'
      ),
    [rows]
  );

  const pastRows = useMemo(
    () =>
      rows.filter(
        (r) =>
          Boolean(r.event?.isPast) ||
          r.status === 'attended' ||
          r.status === 'cancelled'
      ),
    [rows]
  );

  const activeRows = tab === 'upcoming' ? upcomingRows : pastRows;

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      const updated = await cancelEnrollment(cancelTarget.id);
      setRows((prev) =>
        prev.map((row) =>
          row.id === cancelTarget.id ? { ...row, status: updated.status } : row
        )
      );
      toast.info(`Enrollment cancelled for ${cancelTarget.event?.title ?? 'event'}`);
      setCancelTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not cancel enrollment.');
    } finally {
      setBusy(false);
    }
  };

  const columns: DataTableColumn<Enrollment>[] = [
    {
      key: 'event',
      header: 'Event',
      render: (row) => (
        <div>
          <Link
            to={`/events/${row.eventId}`}
            className="font-medium text-ink hover:text-brand"
          >
            {row.event?.title ?? 'Event'}
          </Link>
          <p className="text-xs text-muted">
            {row.event?.department === 'All' ? 'All departments' : row.event?.department ?? ''}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & time (IST)',
      render: (row) => (
        <span className="tabular-nums text-xs text-ink-secondary">
          {row.event?.dateLabel ?? '—'}
        </span>
      ),
    },
    {
      key: 'venue',
      header: 'Venue',
      render: (row) => (
        <span className="text-xs text-ink-secondary">{row.event?.venue ?? '—'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (row) => {
        const canCancel = row.status === 'registered' || row.status === 'waitlisted';
        if (!canCancel) {
          return (
            <Link
              to={`/events/${row.eventId}`}
              className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-muted hover:text-ink whitespace-nowrap"
            >
              View
            </Link>
          );
        }
        return (
          <button
            type="button"
            onClick={() => setCancelTarget(row)}
            className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap"
          >
            Cancel
          </button>
        );
      },
    },
  ];

  const isCompletelyEmpty = !loading && !error && rows.length === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="max-w-2xl">
        <p className="text-xs font-medium text-muted">
          {user?.name} · {user?.registerNumber ?? 'Student'} · {user?.department}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          My enrollments
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Track your upcoming campus registrations and past attendance.
        </p>
      </header>

      <div className="mt-8 flex items-center gap-1 border-b border-line" role="tablist" aria-label="Enrollment schedule">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'upcoming'}
          onClick={() => setTab('upcoming')}
          className={`min-h-[44px] border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
            tab === 'upcoming'
              ? 'border-brand text-ink'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          Upcoming <span className="ml-1 tabular-nums text-xs text-muted">({upcomingRows.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'past'}
          onClick={() => setTab('past')}
          className={`min-h-[44px] border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
            tab === 'past'
              ? 'border-brand text-ink'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          Past <span className="ml-1 tabular-nums text-xs text-muted">({pastRows.length})</span>
        </button>
      </div>

      <section className="mt-6">
        <DataTable
          columns={columns}
          data={activeRows}
          rowKey={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={loadEnrollments}
          emptyTitle={
            isCompletelyEmpty
              ? "You haven't enrolled in anything yet"
              : tab === 'upcoming'
              ? 'No upcoming enrollments'
              : 'No past enrollments yet'
          }
          emptyDescription={
            isCompletelyEmpty || tab === 'upcoming'
              ? "You haven't enrolled in anything yet. Browse events to find workshops, talks, or sports."
              : 'Completed and cancelled events will appear here after their scheduled dates.'
          }
          emptyActionLabel={tab === 'upcoming' || isCompletelyEmpty ? 'Browse events' : undefined}
          onEmptyAction={
            tab === 'upcoming' || isCompletelyEmpty ? () => navigate('/events') : undefined
          }
        />
      </section>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel enrollment?"
        description={
          cancelTarget
            ? `Your seat for "${cancelTarget.event?.title ?? 'this event'}" will be released to other students.`
            : ''
        }
        confirmLabel="Cancel enrollment"
        cancelLabel="Keep seat"
        tone="danger"
        loading={busy}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
