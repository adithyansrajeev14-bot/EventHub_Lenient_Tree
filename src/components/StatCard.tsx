import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'brand' | 'accent';
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
  className = '',
}: StatCardProps) {
  const valueTone =
    tone === 'accent'
      ? 'text-accent'
      : tone === 'brand'
      ? 'text-brand'
      : 'text-ink';

  return (
    <div
      className={`rounded-[6px] border border-line bg-paper-card p-4 backdrop-blur-md ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {Icon ? (
          <Icon className="h-4 w-4 text-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
        ) : null}
      </div>
      <div className={`mt-2 font-serif text-2xl font-medium leading-tight tabular-nums ${valueTone}`}>
        {value}
      </div>
      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
