import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchParticipantsForEvent,
  toggleParticipantAttendance,
  type EventParticipantRow,
} from '../../api/eventsApi';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { SearchBar } from '../../components/SearchBar';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import type { EventItem } from '../../lib/types';

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function AdminEventParticipantsPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [participants, setParticipants] = useState<EventParticipantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadRoster = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchParticipantsForEvent(id);
      setEvent(data.event);
      setParticipants(data.participants);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load participants.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter(({ student }) => {
      const hay = `${student.name} ${student.registerNumber} ${student.department}`.toLowerCase();
      return hay.includes(q);
    });
  }, [participants, search]);

  const handleToggleAttendance = async (row: EventParticipantRow) => {
    setTogglingId(row.enrollment.id);
    try {
      const nextStatus = row.enrollment.status === 'attended' ? 'registered' : 'attended';
      const updated = await toggleParticipantAttendance(row.enrollment.id, nextStatus);
      setParticipants((prev) =>
        prev.map((item) =>
          item.enrollment.id === row.enrollment.id
            ? { ...item, enrollment: updated }
            : item
        )
      );
      toast.success(
        `${row.student.name} marked as ${
          updated.status === 'attended' ? 'Attended' : 'Registered'
        }`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update attendance.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleExportCsv = () => {
    if (!event) return;
    const header = [
      'Register Number',
      'Name',
      'Email',
      'Department',
      'Year',
      'Status',
      'Enrolled At',
    ];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...filtered.map(({ student, enrollment }) =>
        [
          student.registerNumber,
          student.name,
          student.email,
          student.department,
          student.year,
          enrollment.status,
          enrollment.enrolledAtLabel,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.id}-participants.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} participants to CSV`);
  };

  const activeCount = useMemo(
    () =>
      participants.filter(
        (p) => p.enrollment.status === 'registered' || p.enrollment.status === 'attended'
      ).length,
    [participants]
  );

  const columns: DataTableColumn<EventParticipantRow>[] = [
    {
      key: 'registerNumber',
      header: 'Register No.',
      render: ({ student }) => (
        <span className="font-medium tabular-nums text-ink">{student.registerNumber}</span>
      ),
    },
    {
      key: 'name',
      header: 'Student',
      render: ({ student }) => (
        <div>
          <Link
            to={`/admin/students/${student.id}`}
            className="font-medium text-ink hover:text-brand"
          >
            {student.name}
          </Link>
          <p className="text-xs text-muted">{student.email}</p>
        </div>
      ),
    },
    {
      key: 'deptYear',
      header: 'Dept / Year',
      render: ({ student }) => (
        <span className="text-xs text-ink-secondary">
          {student.department} · {student.year}
        </span>
      ),
    },
    {
      key: 'enrolledAt',
      header: 'Enrolled',
      render: ({ enrollment }) => (
        <span className="tabular-nums text-xs text-muted">{enrollment.enrolledAtLabel}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: ({ enrollment }) => <StatusBadge status={enrollment.status} />,
    },
    {
      key: 'attendance',
      header: 'Attendance',
      align: 'right',
      render: (row) => {
        const canToggle =
          row.enrollment.status === 'registered' || row.enrollment.status === 'attended';
        if (!canToggle) {
          return <span className="text-xs text-muted">—</span>;
        }
        const isAttended = row.enrollment.status === 'attended';
        return (
          <button
            type="button"
            disabled={togglingId === row.enrollment.id}
            onClick={() => handleToggleAttendance(row)}
            className={`inline-flex h-11 items-center rounded-[6px] border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
              isAttended
                ? 'border-brand/45 bg-brand-soft text-brand hover:bg-brand/25'
                : 'border-line-strong bg-paper-subtle text-ink hover:bg-white/10'
            } disabled:opacity-50`}
          >
            {isAttended ? 'Attended' : 'Mark attended'}
          </button>
        );
      },
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        to="/admin/events"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        Back to events
      </Link>

      {error && !loading ? (
        <div className="mt-6">
          <EmptyState
            title="Event roster unavailable"
            description={error}
            actionLabel="Retry"
            onAction={loadRoster}
          />
        </div>
      ) : (
        <>
          <header className="mt-4 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-muted">
                Admin Desk · Participants Roster
              </p>
              <h1 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                {event ? event.title : 'Loading participants...'}
              </h1>
              {event ? (
                <p className="mt-1 text-xs tabular-nums text-muted">
                  {event.dateLabel} · {event.venue} · {activeCount}/{event.capacity} seats filled
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {event ? (
                <Link
                  to={`/admin/events/${event.id}/edit`}
                  className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper-card px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap"
                >
                  Edit event
                </Link>
              ) : null}
              <button
                type="button"
                disabled={loading || filtered.length === 0}
                onClick={handleExportCsv}
                className="inline-flex h-11 items-center gap-1.5 rounded-[6px] border border-brand/40 bg-brand/20 px-4 text-xs font-medium text-ink hover:bg-brand/30 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                Export CSV
              </button>
            </div>
          </header>

          <section className="mt-5 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search student name or register no..."
              className="w-full sm:max-w-xs"
            />
            <span className="text-xs tabular-nums text-muted whitespace-nowrap">
              {filtered.length} {filtered.length === 1 ? 'participant' : 'participants'}
            </span>
          </section>

          <section className="mt-4">
            <DataTable
              columns={columns}
              data={filtered}
              rowKey={(row) => row.enrollment.id}
              loading={loading}
              error={error}
              onRetry={loadRoster}
              emptyTitle="No participants yet"
              emptyDescription="No students match your search or have enrolled in this event yet."
              emptyActionLabel={search ? 'Clear search' : undefined}
              onEmptyAction={search ? () => setSearch('') : undefined}
            />
          </section>
        </>
      )}
    </div>
  );
}
