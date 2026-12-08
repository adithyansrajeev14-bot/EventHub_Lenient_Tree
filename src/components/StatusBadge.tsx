import type { EnrollmentStatus, EventStatus } from '../lib/types';

export type BadgeStatus = EnrollmentStatus | EventStatus;

interface StatusBadgeProps {
  status: BadgeStatus;
  className?: string;
}

const STATUS_STYLES: Record<BadgeStatus, { label: string; classes: string }> = {
  registered: {
    label: 'Registered',
    classes: 'bg-brand-soft text-brand border border-brand/35',
  },
  waitlisted: {
    label: 'Waitlisted',
    classes: 'bg-amber-400/15 text-amber-300 border border-amber-300/35',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-paper-subtle text-muted border border-line',
  },
  attended: {
    label: 'Attended',
    classes: 'bg-white/15 text-ink border border-line-strong',
  },
  draft: {
    label: 'Draft',
    classes: 'bg-transparent text-muted border border-line-strong',
  },
  published: {
    label: 'Published',
    classes: 'bg-transparent text-brand border border-brand',
  },
  completed: {
    label: 'Completed',
    classes: 'bg-paper-subtle text-ink-secondary border border-line-strong',
  },
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-xs font-medium leading-4 whitespace-nowrap shrink-0 ${config.classes} ${className}`}
    >
      {config.label}
    </span>
  );
}
