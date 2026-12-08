import { Calendar, Check, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatCategory,
  formatSeatsLeftText,
  getEnrollDisabledReason,
  getSeatsRemaining,
  isLowSeats,
} from '../lib/formatters';
import type { EnrollmentStatus, EventItem } from '../lib/types';
import { StatusBadge } from './StatusBadge';

interface EventCardProps {
  event: EventItem;
  enrollmentStatus?: EnrollmentStatus;
  onEnroll?: (event: EventItem) => void;
  onCancelEnrollment?: (event: EventItem) => void;
  busy?: boolean;
  className?: string;
}

export function EventCard({
  event,
  enrollmentStatus,
  onEnroll,
  onCancelEnrollment,
  busy = false,
  className = '',
}: EventCardProps) {
  const remaining = getSeatsRemaining(event);
  const lowSeats = isLowSeats(event);
  const isEnrolled = enrollmentStatus === 'registered' || enrollmentStatus === 'attended';
  const isWaitlisted = enrollmentStatus === 'waitlisted';
  const disabledReason = getEnrollDisabledReason(event);

  const departmentLabel = event.department === 'All' ? 'All departments' : event.department;

  return (
    <article
      className={`group flex flex-col justify-between rounded-[6px] border border-line bg-paper-card p-5 backdrop-blur-md transition-all hover:border-line-strong hover:shadow-card ${className}`}
    >
      <div>
        <div className="flex items-start gap-3.5">
          {/* Stacked date block: day big, month small */}
          <div
            className="flex w-12 shrink-0 flex-col items-center justify-center rounded-[6px] border border-line bg-paper py-2 text-center"
            aria-hidden="true"
          >
            <span className="font-serif text-2xl font-medium leading-none tabular-nums text-ink">
              {event.dayNumber}
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
              {event.monthLabel}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted">
                <span>{formatCategory(event.category)}</span>
                <span className="mx-1.5 text-line-strong" aria-hidden="true">
                  /
                </span>
                <span>{departmentLabel}</span>
              </p>

              {enrollmentStatus && enrollmentStatus !== 'cancelled' ? (
                <StatusBadge status={enrollmentStatus} />
              ) : event.status !== 'published' ? (
                <StatusBadge status={event.status} />
              ) : null}
            </div>

            <h3 className="mt-1.5 font-serif text-xl font-medium leading-snug text-ink">
              <Link
                to={`/events/${event.id}`}
                className="hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {event.title}
              </Link>
            </h3>
          </div>
        </div>

        <dl className="mt-4 space-y-1.5 pl-[62px] text-xs text-muted">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden="true" />
            <dt className="sr-only">Date and time</dt>
            <dd className="tabular-nums text-ink-secondary">{event.dateLabel}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden="true" />
            <dt className="sr-only">Venue</dt>
            <dd className="text-ink-secondary">{event.venue}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <div className="min-w-0">
          {isEnrolled ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand">
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              You&apos;re enrolled
            </span>
          ) : isWaitlisted ? (
            <span className="text-xs font-medium text-amber-300">On waitlist</span>
          ) : (
            <span
              className={`text-xs font-medium tabular-nums ${
                lowSeats ? 'text-accent' : remaining === 0 ? 'text-ink font-semibold' : 'text-muted'
              }`}
            >
              {formatSeatsLeftText(event)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isEnrolled || isWaitlisted ? (
            onCancelEnrollment && enrollmentStatus !== 'attended' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => onCancelEnrollment(event)}
                className="inline-flex h-11 items-center justify-center rounded-[6px] border border-line-strong bg-paper px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            ) : (
              <Link
                to={`/events/${event.id}`}
                className="inline-flex h-11 items-center justify-center rounded-[6px] border border-line-strong bg-paper px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
              >
                View details
              </Link>
            )
          ) : disabledReason ? (
            <Link
              to={`/events/${event.id}`}
              className="inline-flex h-11 items-center justify-center rounded-[6px] border border-line bg-paper px-3.5 text-xs font-medium text-muted hover:text-ink whitespace-nowrap shrink-0"
            >
              View details
            </Link>
          ) : onEnroll ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onEnroll(event)}
              className="inline-flex h-11 items-center justify-center rounded-[6px] bg-accent-fill px-4 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-accent-fill-hover whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {busy ? 'Saving...' : 'Enroll'}
            </button>
          ) : (
            <Link
              to={`/events/${event.id}`}
              className="inline-flex h-11 items-center justify-center rounded-[6px] bg-accent-fill px-4 text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover whitespace-nowrap shrink-0"
            >
              View event
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
