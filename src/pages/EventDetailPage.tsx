import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Calendar, Check, Clock, MapPin, Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  cancelEnrollment,
  enrollInEvent,
  fetchEventById,
} from '../api/eventsApi';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Loader } from '../components/Loader';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCategory,
  formatSeatsLeftText,
  getEnrollDisabledReason,
  isLowSeats,
} from '../lib/formatters';
import type { EventItem } from '../lib/types';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const found = await fetchEventById(id);
      setEvent(found);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load event details. Refresh to try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const activeEnrollment =
    event?.myEnrollment && event.myEnrollment.status !== 'cancelled'
      ? event.myEnrollment
      : null;

  const handleEnroll = async () => {
    if (!event) return;
    if (!user) {
      toast.info('Sign in with your college account to enroll.');
      navigate('/login', { state: { from: `/events/${event.id}` } });
      return;
    }

    setBusy(true);
    try {
      const result = await enrollInEvent(event.id);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              enrolledCount: result.seatsTaken,
              myEnrollment: result.enrollment,
            }
          : prev
      );
      toast.success(`You're enrolled in ${event.title}`, `${event.dateLabel} · ${event.venue}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Enrollment failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!event || !activeEnrollment) return;
    setBusy(true);
    try {
      const updated = await cancelEnrollment(activeEnrollment.id);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              enrolledCount: Math.max(0, prev.enrolledCount - 1),
              myEnrollment: updated,
            }
          : prev
      );
      setConfirmOpen(false);
      toast.info(`Enrollment cancelled for ${event.title}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not cancel enrollment.');
    } finally {
      setBusy(false);
    }
  };

  const disabledReason = event ? getEnrollDisabledReason(event) : null;

  const safeBannerUrl =
    event?.bannerImage && /^https?:\/\//i.test(event.bannerImage.trim())
      ? event.bannerImage.trim()
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link
        to="/events"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back to events
      </Link>

      <div className="mt-4">
        {loading ? (
          <Loader variant="detail" />
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-[6px] border border-line bg-paper-card p-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-ink">Failed to load event</p>
                <p className="mt-0.5 text-sm text-muted">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadDetail}
              className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper px-4 text-xs font-medium text-ink"
            >
              Retry
            </button>
          </div>
        ) : !event ? (
          <EmptyState
            title="Event not found"
            description="This event notice may have been removed or the link is incorrect."
            actionLabel="Browse events"
            onAction={() => navigate('/events')}
          />
        ) : (
          <>
            {safeBannerUrl ? (
              <div className="overflow-hidden rounded-[6px] border border-line bg-paper-subtle">
                <img
                  src={safeBannerUrl}
                  alt={event.title}
                  referrerPolicy="no-referrer"
                  className="h-52 w-full object-cover sm:h-64"
                />
              </div>
            ) : (
              <div
                className={`flex min-h-[144px] flex-col justify-between rounded-[6px] p-6 backdrop-blur-md sm:min-h-[168px] sm:p-8 ${
                  event.status === 'cancelled'
                    ? 'border border-line bg-paper-subtle text-ink'
                    : event.status === 'draft'
                    ? 'border border-line-strong bg-paper-card text-ink'
                    : 'border border-brand/35 bg-gradient-to-br from-[#10294E]/90 to-[#0B1B36]/90 text-ink'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`text-xs font-medium ${
                      event.status === 'published' ? 'text-ink-secondary' : 'text-muted'
                    }`}
                  >
                    {event.department === 'All' ? 'All departments' : `${event.department} Department`}
                  </span>
                  <span
                    className={`font-serif text-2xl font-medium tabular-nums ${
                      event.status === 'published' ? 'text-ink' : 'text-ink'
                    }`}
                  >
                    {event.dayNumber} {event.monthLabel}
                  </span>
                </div>
                <p className="mt-6 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  {formatCategory(event.category)}
                </p>
              </div>
            )}

            <header className="mt-6 border-b border-line pb-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-muted">
                  {formatCategory(event.category)} ·{' '}
                  {event.department === 'All' ? 'All departments' : event.department}
                </span>
                {activeEnrollment ? (
                  <StatusBadge status={activeEnrollment.status} />
                ) : (
                  <StatusBadge status={event.status} />
                )}
              </div>

              <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                {event.title}
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-secondary">
                {event.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {activeEnrollment ? (
                  activeEnrollment.status === 'attended' ? (
                    <span className="inline-flex h-11 items-center gap-2 rounded-[6px] border border-line bg-paper-card px-4 text-sm font-medium text-ink">
                      <Check className="h-4 w-4 text-brand" strokeWidth={1.75} />
                      Attended
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmOpen(true)}
                        className="inline-flex h-11 items-center justify-center rounded-[6px] border border-line-strong bg-paper-card px-4 text-sm font-medium text-ink hover:bg-paper-subtle disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        Cancel enrollment
                      </button>
                      <span className="text-sm font-medium text-brand">
                        You&apos;re enrolled in this event.
                      </span>
                    </>
                  )
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={busy || Boolean(disabledReason)}
                      onClick={handleEnroll}
                      className="inline-flex h-11 items-center justify-center rounded-[6px] bg-accent-fill px-5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-accent-fill-hover disabled:cursor-not-allowed disabled:border disabled:border-line disabled:bg-paper-subtle disabled:text-muted whitespace-nowrap shrink-0"
                    >
                      {busy ? 'Enrolling...' : 'Enroll'}
                    </button>
                    {disabledReason ? (
                      <span className="text-sm text-muted">{disabledReason}</span>
                    ) : null}
                  </>
                )}
              </div>
            </header>

            <div className="mt-8 grid gap-8 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">About this event</h2>
                  <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-ink-secondary sm:text-base">
                    {event.description}
                  </p>
                </div>

                <div className="border-t border-line pt-6">
                  <h2 className="text-sm font-semibold text-ink">Organizer</h2>
                  <p className="mt-2 text-sm font-medium text-ink">{event.organizerName}</p>
                  <p className="text-xs text-muted">{event.organizerRole}</p>
                </div>
              </div>

              <aside className="h-fit rounded-[6px] border border-line bg-paper-card p-5">
                <h2 className="font-serif text-lg font-medium text-ink">Notice details</h2>

                <dl className="mt-4 space-y-3.5 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} />
                    <div>
                      <dt className="text-xs text-muted">Date &amp; time (IST)</dt>
                      <dd className="font-medium tabular-nums text-ink">{event.dateLabel}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} />
                    <div>
                      <dt className="text-xs text-muted">Venue</dt>
                      <dd className="font-medium text-ink">{event.venue}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} />
                    <div>
                      <dt className="text-xs text-muted">Deadline</dt>
                      <dd className="tabular-nums text-ink">
                        Registration closes {event.registrationCloses}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} />
                    <div>
                      <dt className="text-xs text-muted">Seats left</dt>
                      <dd
                        className={`font-medium tabular-nums ${
                          isLowSeats(event) ? 'text-accent' : 'text-ink'
                        }`}
                      >
                        {formatSeatsLeftText(event)} ({event.enrolledCount}/{event.capacity})
                      </dd>
                    </div>
                  </div>
                </dl>
              </aside>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel enrollment?"
        description={
          event
            ? `Your seat for "${event.title}" will be released to other students.`
            : ''
        }
        confirmLabel="Cancel enrollment"
        cancelLabel="Keep seat"
        tone="danger"
        loading={busy}
        onConfirm={handleCancel}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
