import React from 'react';
import { AlertCircle, ArrowUpDown } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { Loader } from './Loader';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortable?: boolean;
  widthClass?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription = 'Try changing your search or filters to see matching entries.',
  emptyActionLabel,
  onEmptyAction,
  sortKey,
  sortDirection = 'asc',
  onSort,
  onRowClick,
  className = '',
}: DataTableProps<T>) {
  if (loading) {
    return <Loader variant="table" count={5} columns={columns.length} className={className} />;
  }

  if (error) {
    return (
      <div
        className={`flex flex-col items-start gap-3 rounded-[6px] border border-line bg-paper-card p-6 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between ${className}`}
        role="alert"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-4 w-4 text-accent shrink-0" strokeWidth={1.5} />
          <div>
            <p className="text-sm font-medium text-ink">Could not load records</p>
            <p className="mt-0.5 text-sm text-muted">{error}</p>
          </div>
        </div>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper px-4 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
        className={className}
      />
    );
  }

  return (
    <div className={`w-full min-w-0 overflow-hidden rounded-[6px] border border-line bg-paper-card backdrop-blur-md ${className}`}>
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-paper-subtle/70">
              {columns.map((col) => {
                const isRight = col.align === 'right';
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-2 text-xs font-semibold text-muted whitespace-nowrap ${
                      isRight ? 'text-right' : 'text-left'
                    } ${col.widthClass ?? ''}`}
                  >
                    {col.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.key)}
                        className={`inline-flex min-h-[44px] items-center gap-1 hover:text-ink ${
                          isSorted ? 'text-ink' : ''
                        }`}
                      >
                        <span>{col.header}</span>
                        <ArrowUpDown
                          className={`h-3 w-3 ${isSorted ? 'text-brand' : 'text-muted/70'}`}
                          strokeWidth={1.5}
                        />
                        {isSorted ? (
                          <span className="sr-only">
                            {sortDirection === 'asc' ? 'sorted ascending' : 'sorted descending'}
                          </span>
                        ) : null}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`${
                  onRowClick ? 'cursor-pointer' : ''
                } hover:bg-paper-subtle/50 transition-colors`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-sm text-ink ${
                      col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
