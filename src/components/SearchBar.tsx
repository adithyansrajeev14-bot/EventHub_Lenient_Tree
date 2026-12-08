import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search events, venues, or organizers...',
  label = 'Search',
  className = '',
}: SearchBarProps) {
  return (
    <div className={`relative ${className}`}>
      <label className="sr-only" htmlFor="eventhub-search-input">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <input
        id="eventhub-search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-[6px] border border-line bg-paper-card pl-9 pr-11 text-sm text-ink placeholder:text-muted/80 hover:border-line-strong focus:border-brand focus:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[6px] text-muted hover:text-ink"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      ) : null}
    </div>
  );
}
