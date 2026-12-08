import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  deactivateStudent,
  fetchStudentById,
} from '../../api/eventsApi';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { Loader } from '../../components/Loader';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import type { Enrollment, Student } from '../../lib/types';

export function AdminStudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();

  const [student, setStudent] = useState<Student | null>(null);
  const [history, setHistory] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadStudentDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStudentById(id);
      setStudent(data.student);
      setHistory(data.enrollments);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load student profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudentDetail();
  }, [loadStudentDetail]);

  const handleDeactivate = async () => {
    if (!student) return;
    setBusy(true);
    try {
      const updated = await deactivateStudent(student.id);
      setStudent(updated);
      toast.info(`Deactivated ${updated.name}`);
      setConfirmOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not deactivate student.');
    } finally {
      setBusy(false);
    }
  };

  const columns: DataTableColumn<Enrollment>[] = [
    {
      key: 'event',
      header: 'Event',
      render: (row) => (
        <Link
          to={`/admin/events/${row.eventId}/participants`}
          className="font-medium text-ink hover:text-brand"
        >
          {row.event?.title ?? 'Event'}
        </Link>
      ),
    },
    {
      key: 'date',
      header: 'Date (IST)',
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
      key: 'enrolledAt',
      header: 'Enrolled on',
      render: (row) => (
        <span className="tabular-nums text-xs text-muted">{row.enrolledAtLabel}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        to="/admin/students"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        Back to students
      </Link>

      <div className="mt-4">
        {loading ? (
          <Loader variant="detail" />
        ) : error || !student ? (
          <EmptyState
            title="Student not found"
            description={error ?? 'This student record could not be loaded.'}
            actionLabel={error ? 'Retry' : 'Back to students'}
            onAction={loadStudentDetail}
          />
        ) : (
          <div className="space-y-8">
            <section className="rounded-[6px] border border-line bg-paper-card p-6 backdrop-blur-md">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-medium tabular-nums text-muted">
                      {student.registerNumber}
                    </span>
                    {student.active ? (
                      <span className="inline-flex rounded-[4px] border border-brand/35 bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex rounded-[4px] border border-line bg-paper-subtle px-2 py-0.5 text-xs font-medium text-muted">
                        Deactivated
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 font-serif text-2xl font-medium text-ink sm:text-3xl">
                    {student.name}
                  </h1>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {student.department} · {student.year} ({student.semester})
                  </p>
                </div>

                {student.active ? (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper px-4 text-xs font-medium text-accent hover:bg-accent-soft whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    Deactivate student
                  </button>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                  {student.email}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                  {student.phone}
                </span>
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Enrollment history</h2>
                <span className="text-xs tabular-nums text-muted">
                  {history.length} {history.length === 1 ? 'record' : 'records'}
                </span>
              </div>

              <DataTable
                columns={columns}
                data={history}
                rowKey={(row) => row.id}
                emptyTitle="No enrollments recorded"
                emptyDescription="This student has not enrolled in any campus events yet."
              />
            </section>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Deactivate student account?"
        description={
          student
            ? `${student.name} (${student.registerNumber}) will be marked deactivated and blocked from new enrollments.`
            : ''
        }
        confirmLabel="Deactivate"
        cancelLabel="Keep active"
        tone="danger"
        loading={busy}
        onConfirm={handleDeactivate}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
