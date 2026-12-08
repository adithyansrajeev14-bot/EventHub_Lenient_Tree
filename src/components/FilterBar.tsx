import { RotateCcw } from 'lucide-react';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterGroup {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

interface FilterBarProps {
  groups: FilterGroup[];
  onReset?: () => void;
  hasActiveFilters?: boolean;
  className?: string;
}

export function FilterBar({
  groups,
  onReset,
  hasActiveFilters = false,
  className = '',
}: FilterBarProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {groups.map((group) => (
        <div key={group.id} className="flex min-w-0 max-w-full flex-1 items-center gap-2 sm:flex-initial">
          <label
            htmlFor={`filter-${group.id}`}
            className="text-xs font-medium text-muted whitespace-nowrap shrink-0"
          >
            {group.label}
          </label>
          <select
            id={`filter-${group.id}`}
            value={group.value}
            onChange={(e) => group.onChange(e.target.value)}
            className="h-11 min-w-0 w-full rounded-[6px] border border-line bg-paper-card px-3 pr-8 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none sm:w-auto"
          >
            {group.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ))}

      {hasActiveFilters && onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-11 items-center gap-1.5 rounded-[6px] border border-line bg-paper px-3.5 text-xs font-medium text-muted hover:border-line-strong hover:text-ink whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
