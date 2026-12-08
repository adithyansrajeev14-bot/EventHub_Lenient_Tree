import type { LucideIcon } from 'lucide-react';
import { CalendarX2 } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = CalendarX2,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-start rounded-[6px] border border-line bg-paper-card px-6 py-10 text-left backdrop-blur-md sm:items-center sm:text-center ${className}`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-line bg-paper text-muted">
        <Icon className="h-4 w-4" strokeWidth={1.5} />
      </div>
      <h3 className="mt-4 font-serif text-lg font-medium text-ink">{title}</h3>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-line-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink/40 hover:bg-paper-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
