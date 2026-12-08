import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  className = '',
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    pages.push(p);
  }

  return (
    <div
      className={`flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="text-xs text-muted tabular-nums">
        {totalItems === 0
          ? 'No records to show'
          : `Showing ${startItem}–${endItem} of ${totalItems}`}
      </p>

      <nav className="flex flex-wrap items-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="inline-flex h-11 items-center gap-1 rounded-[6px] border border-line bg-paper-card px-3 text-xs font-medium text-ink hover:border-line-strong hover:bg-paper-subtle disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Prev
        </button>

        <div className="flex flex-wrap items-center gap-1">
          {pages.map((page) => {
            const isCurrent = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex h-11 min-w-[44px] items-center justify-center rounded-[6px] border px-2.5 text-xs font-medium tabular-nums whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'border-brand/50 bg-accent-fill text-white'
                    : 'border-line bg-paper-card text-ink hover:border-line-strong hover:bg-paper-subtle'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="inline-flex h-11 items-center gap-1 rounded-[6px] border border-line bg-paper-card px-3 text-xs font-medium text-ink hover:border-line-strong hover:bg-paper-subtle disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </nav>
    </div>
  );
}
