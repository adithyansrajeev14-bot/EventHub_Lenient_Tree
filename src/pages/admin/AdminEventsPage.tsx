import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { deleteEvent, fetchEvents, updateEventStatus } from '../../api/eventsApi';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { FilterBar } from '../../components/FilterBar';
import { Pagination } from '../../components/Pagination';
import { SearchBar } from '../../components/SearchBar';
import { useToast } from '../../context/ToastContext';
import { ALL_CATEGORIES, formatCategory, isLowSeats } from '../../lib/formatters';
import type { EventItem, EventStatus, PaginationMeta } from '../../lib/types';

const PAGE_SIZE = 8;

type RowAction =
  | { type: 'delete'; event: EventItem }
  | { type: 'cancel'; event: EventItem };

export function AdminEventsPage() {
  const toast = useToast();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState<'title' | 'enrolledCount'>('title');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const [pendingAction, setPendingAction] = useState<RowAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchEvents({
        search: search.trim() || undefined,
        category,
        status: statusFilter,
        page,
        limit: PAGE_SIZE,
      });
      setEvents(result.events);
      setMeta(result.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch events.');
    } finally {
      setLoading(false);
    }
  }, [search, category, statusFilter, page]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    setPage(1);
  }, [search, category, statusFilter]);

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'enrolledCount') {
        return (a.enrolledCount - b.enrolledCount) * mul;
      }
      return a.title.localeCompare(b.title) * mul;
    });
  }, [events, sortKey, sortDir]);

  const handleSort = (key: string) => {
    if (key !== 'title' && key !== 'enrolledCount') return;
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleStatusChange = async (event: EventItem, nextStatus: EventStatus) => {
    if (nextStatus === 'cancelled' && event.enrolledCount > 0 && event.status !== 'cancelled') {
      setPendingAction({ type: 'cancel', event });
      return;
    }
    setUpdatingStatusId(event.id);
    try {
      const updated = await updateEventStatus(event.id, nextStatus);
      setEvents((prev) => prev.map((e) => (e.id === event.id ? updated : e)));
      toast.success(`Updated status for "${event.title}" to ${nextStatus}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update event status.');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmRowAction = async () => {
    if (!pendingAction) return;
    setActionBusy(true);
    try {
      if (pendingAction.type === 'delete') {
        await deleteEvent(pendingAction.event.id);
        toast.success(`Deleted "${pendingAction.event.title}"`);
        setPendingAction(null);
        await loadEvents();
      } else {
        const updated = await updateEventStatus(pendingAction.event.id, 'cancelled');
        setEvents((prev) =>
          prev.map((e) => (e.id === pendingAction.event.id ? updated : e))
        );
        toast.info(`Cancelled "${pendingAction.event.title}"`);
        setPendingAction(null);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not complete action. Try again.'
      );
      setPendingAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setStatusFilter('all');
  };

  const hasFilters = search !== '' || category !== 'all' || statusFilter !== 'all';

  const columns: DataTableColumn<EventItem>[] = [
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      render: (row) => (
        <div>
          <Link
            to={`/admin/events/${row.id}/participants`}
            className="font-medium text-ink hover:text-brand"
          >
            {row.title}
          </Link>
          <p className="text-xs text-muted">{row.venue}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <span className="text-xs text-ink-secondary">{formatCategory(row.category)}</span>
      ),
    },
    {
      key: 'dateLabel',
      header: 'Date',
      render: (row) => (
        <span className="tabular-nums text-xs text-ink-secondary whitespace-nowrap">
          {row.dateLabel}
        </span>
      ),
    },
    {
      key: 'enrolledCount',
      header: 'Seats',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span
          className={`tabular-nums text-xs font-medium whitespace-nowrap ${
            isLowSeats(row) ? 'text-accent' : 'text-ink'
          }`}
        >
          {row.enrolledCount} / {row.capacity}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <select
          aria-label={`Status for ${row.title}`}
          disabled={updatingStatusId === row.id}
          value={row.status}
          onChange={(e) => handleStatusChange(row, e.target.value as EventStatus)}
          className="h-11 rounded-[6px] border border-line bg-paper px-2.5 text-xs font-medium text-ink hover:border-line-strong focus:border-brand focus:outline-none disabled:opacity-50"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const hasEnrollments = row.enrolledCount > 0;
        return (
          <div className="inline-flex items-center justify-end gap-1.5 text-xs font-medium whitespace-nowrap">
            <Link
              to={`/admin/events/${row.id}/participants`}
              className="inline-flex min-h-[44px] items-center px-2 text-brand hover:underline"
            >
              Roster
            </Link>
            <Link
              to={`/admin/events/${row.id}/edit`}
              className="inline-flex min-h-[44px] items-center px-2 text-ink-secondary hover:text-ink"
            >
              Edit
            </Link>
            {hasEnrollments ? (
              <button
                type="button"
                disabled={row.status === 'cancelled'}
                onClick={() => setPendingAction({ type: 'cancel', event: row })}
                className="inline-flex min-h-[44px] items-center px-2 text-accent hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
              >
                {row.status === 'cancelled' ? 'Cancelled' : 'Cancel event'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPendingAction({ type: 'delete', event: row })}
                className="inline-flex min-h-[44px] items-center px-2 text-accent hover:underline"
              >
                Delete
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted">Admin Desk · Events</p>
          <h1 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Manage events
          </h1>
        </div>
        <Link
          to="/admin/events/new"
          className="inline-flex h-11 items-center gap-1.5 rounded-[6px] bg-accent-fill px-4 text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
          New event
        </Link>
      </header>

      <section className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search events by title..."
          className="w-full lg:max-w-xs"
        />
        <FilterBar
          hasActiveFilters={hasFilters}
          onReset={resetFilters}
          groups={[
            {
              id: 'admin-cat',
              label: 'Category',
              value: category,
              onChange: setCategory,
              options: ALL_CATEGORIES,
            },
            {
              id: 'admin-status',
              label: 'Status',
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { value: 'all', label: 'All statuses' },
                { value: 'draft', label: 'Draft' },
                { value: 'published', label: 'Published' },
                { value: 'cancelled', label: 'Cancelled' },
                { value: 'completed', label: 'Completed' },
              ],
            },
          ]}
        />
      </section>

      <section className="mt-5">
        <DataTable
          columns={columns}
          data={sortedEvents}
          rowKey={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={loadEvents}
          sortKey={sortKey}
          sortDirection={sortDir}
          onSort={handleSort}
          emptyTitle="No matching events"
          emptyDescription="Adjust your search or filter choices to view campus events."
          emptyActionLabel={hasFilters ? 'Clear filters' : undefined}
          onEmptyAction={hasFilters ? resetFilters : undefined}
        />

        {!loading && !error && meta.total > 0 ? (
          <Pagination
            className="mt-5"
            currentPage={meta.page}
            totalItems={meta.total}
            pageSize={meta.limit}
            onPageChange={setPage}
          />
        ) : null}
      </section>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.type === 'delete' ? 'Delete event?' : 'Cancel event?'}
        description={
          pendingAction?.type === 'delete'
            ? `This will permanently remove "${pendingAction.event.title}".`
            : pendingAction
            ? `"${pendingAction.event.title}" already has ${pendingAction.event.enrolledCount} enrolled students, so it will be marked cancelled instead of deleted.`
            : ''
        }
        confirmLabel={pendingAction?.type === 'delete' ? 'Delete event' : 'Cancel event'}
        cancelLabel="Keep as is"
        tone="danger"
        loading={actionBusy}
        onConfirm={handleConfirmRowAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
