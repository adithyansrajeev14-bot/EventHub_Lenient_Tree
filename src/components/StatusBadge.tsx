import type { EnrollmentStatus, EventStatus } from '../lib/types';

export type BadgeStatus = EnrollmentStatus | EventStatus;

interface StatusBadgeProps {
  status: BadgeStatus;
  className?: string;
}

const STATUS_STYLES: Record<BadgeStatus, { label: string; classes: string }> = {
  registered: {
    label: 'Registered',
    classes: 'bg-brand-soft text-brand border border-[#C6DCD1]',
  },
  waitlisted: {
    label: 'Waitlisted',
    classes: 'bg-[#FDF6E7] text-[#8F5B08] border border-[#EBD5A7]',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-paper-subtle text-muted border border-line',
  },
  attended: {
    label: 'Attended',
    classes: 'bg-ink text-paper border border-ink',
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
