import { useState } from 'react';
import { CalendarDays, Flame, SearchX, Users } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '../components/DataTable';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { FilterBar } from '../components/FilterBar';
import { Footer } from '../components/Footer';
import { Loader } from '../components/Loader';
import { Navbar } from '../components/Navbar';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { StatCard } from '../components/StatCard';
import { StatusBadge, type BadgeStatus } from '../components/StatusBadge';
import { ToastCard } from '../components/Toast';
import { useToast } from '../context/ToastContext';
import { ALL_CATEGORIES, ALL_DEPARTMENTS } from '../lib/formatters';
import type { EventItem, UserRole } from '../lib/types';

const PREVIEW_EVENTS: EventItem[] = [
  {
    id: 'preview-1',
    title: 'Systems Programming with Rust',
    category: 'workshop',
    department: 'CSE',
    venue: 'Main Auditorium, Block A',
    startAt: '2026-12-10T10:00',
    endAt: '2026-12-10T16:00',
    deadlineAt: '2026-12-08T23:59',
    dateLabel: 'Thu, 10 Dec · 10:00 am IST',
    dayNumber: '10',
    monthLabel: 'Dec',
    dateBucket: 'this-week',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '8 Dec, 11:59 pm',
    capacity: 60,
    enrolledCount: 42,
    waitlistedCount: 0,
    status: 'published',
    organizerName: 'Dr. Lakshmi Nair',
    organizerRole: 'Event Coordinator',
    summary: 'Hands-on ownership, borrowing, and async networking session.',
    description: 'Hands-on ownership, borrowing, and async networking session.',
  },
  {
    id: 'preview-2',
    title: 'Embedded PCB Design Clinic',
    category: 'workshop',
    department: 'ECE',
    venue: 'VLSI Lab, Block B',
    startAt: '2026-12-14T09:30',
    endAt: '2026-12-14T13:30',
    deadlineAt: '2026-12-12T23:59',
    dateLabel: 'Mon, 14 Dec · 9:30 am IST',
    dayNumber: '14',
    monthLabel: 'Dec',
    dateBucket: 'this-week',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '12 Dec, 11:59 pm',
    capacity: 20,
    enrolledCount: 18,
    waitlistedCount: 0,
    status: 'published',
    organizerName: 'Prof. Rajesh Menon',
    organizerRole: 'Faculty Advisor',
    summary: 'Design a two-layer STM32 breakout board in KiCad.',
    description: 'Design a two-layer STM32 breakout board in KiCad.',
  },
  {
    id: 'preview-3',
    title: 'Kochi Hardware Hackathon 24h',
    category: 'hackathon',
    department: 'All',
    venue: 'Central Innovation Hall',
    startAt: '2026-12-18T09:00',
    endAt: '2026-12-19T09:00',
    deadlineAt: '2026-12-15T23:59',
    dateLabel: 'Fri, 18 Dec · 9:00 am IST',
    dayNumber: '18',
    monthLabel: 'Dec',
    dateBucket: 'later',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '15 Dec, 11:59 pm',
    capacity: 40,
    enrolledCount: 40,
    waitlistedCount: 4,
    status: 'published',
    organizerName: 'IEEE Student Branch',
    organizerRole: 'Student Chapter',
    summary: '24-hour rapid prototyping build focused on coastal resilience.',
    description: '24-hour rapid prototyping build focused on coastal resilience.',
  },
  {
    id: 'preview-4',
    title: 'Grid Storage & Microgrids Colloquium',
    category: 'seminar',
    department: 'EEE',
    venue: 'Seminar Hall 2',
    startAt: '2026-12-22T14:00',
    endAt: '2026-12-22T16:30',
    deadlineAt: '2026-12-20T23:59',
    dateLabel: 'Tue, 22 Dec · 2:00 pm IST',
    dayNumber: '22',
    monthLabel: 'Dec',
    dateBucket: 'later',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '20 Dec, 11:59 pm',
    capacity: 120,
    enrolledCount: 54,
    waitlistedCount: 0,
    status: 'published',
    organizerName: 'Dr. Sreeja Varma',
    organizerRole: 'HOD EEE',
    summary: 'Industry talk on battery telemetry and campus solar balancing.',
    description: 'Industry talk on battery telemetry and campus solar balancing.',
  },
  {
    id: 'preview-5',
    title: 'Inter-Dept Five-a-Side Football',
    category: 'sports',
    department: 'All',
    venue: 'College Turf Ground',
    startAt: '2027-01-08T16:00',
    endAt: '2027-01-08T19:00',
    deadlineAt: '2027-01-05T23:59',
    dateLabel: 'Fri, 8 Jan · 4:00 pm IST',
    dayNumber: '08',
    monthLabel: 'Jan',
    dateBucket: 'later',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '5 Jan, 11:59 pm',
    capacity: 80,
    enrolledCount: 48,
    waitlistedCount: 0,
    status: 'published',
    organizerName: 'Physical Education Dept',
    organizerRole: 'Sports Coordinator',
    summary: 'Knockout tournament across departments.',
    description: 'Knockout tournament across departments.',
  },
  {
    id: 'preview-6',
    title: 'Acoustic Night & Literary Circle',
    category: 'cultural',
    department: 'All',
    venue: 'Open Air Courtyard',
    startAt: '2027-01-12T17:30',
    endAt: '2027-01-12T20:00',
    deadlineAt: '2027-01-10T23:59',
    dateLabel: 'Tue, 12 Jan · 5:30 pm IST',
    dayNumber: '12',
    monthLabel: 'Jan',
    dateBucket: 'later',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '10 Jan, 11:59 pm',
    capacity: 150,
    enrolledCount: 72,
    waitlistedCount: 0,
    status: 'published',
    organizerName: 'Arts & Cultural Club',
    organizerRole: 'Secretary',
    summary: 'Evening readings and acoustic sets by student bands.',
    description: 'Evening readings and acoustic sets by student bands.',
  },
  {
    id: 'preview-7',
    title: 'CAD & Structural Timber Draft Review',
    category: 'other',
    department: 'CE',
    venue: 'Drawing Studio 1',
    startAt: '2027-01-20T10:00',
    endAt: '2027-01-20T12:30',
    deadlineAt: '2027-01-18T23:59',
    dateLabel: 'Wed, 20 Jan · 10:00 am IST',
    dayNumber: '20',
    monthLabel: 'Jan',
    dateBucket: 'later',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '18 Jan, 11:59 pm',
    capacity: 35,
    enrolledCount: 0,
    waitlistedCount: 0,
    status: 'draft',
    organizerName: 'Civil Dept Desk',
    organizerRole: 'Event Coordinator',
    summary: 'Pending schedule confirmation before notice board release.',
    description: 'Pending schedule confirmation before notice board release.',
  },
  {
    id: 'preview-8',
    title: 'CFD Thermal Simulation Clinic',
    category: 'workshop',
    department: 'ME',
    venue: 'Thermal Lab',
    startAt: '2027-01-24T11:00',
    endAt: '2027-01-24T14:00',
    deadlineAt: '2027-01-22T23:59',
    dateLabel: 'Sun, 24 Jan · 11:00 am IST',
    dayNumber: '24',
    monthLabel: 'Jan',
    dateBucket: 'later',
    isPast: false,
    deadlinePassed: false,
    registrationCloses: '22 Jan, 11:59 pm',
    capacity: 30,
    enrolledCount: 0,
    waitlistedCount: 0,
    status: 'cancelled',
    organizerName: 'Mechanical Dept',
    organizerRole: 'Event Coordinator',
    summary: 'Rescheduled due to lab maintenance.',
    description: 'Rescheduled due to lab maintenance.',
  },
];

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-line pb-3">
      <h2 className="font-serif text-2xl font-medium text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </div>
  );
}

export function ComponentsPreviewPage() {
  const toast = useToast();
  const sampleEvents = PREVIEW_EVENTS;

  // Interactive Navbar preview role
  const [navPreviewRole, setNavPreviewRole] = useState<UserRole>('student');

  // Interactive Search + Filter preview
  const [searchVal, setSearchVal] = useState('');
  const [deptVal, setDeptVal] = useState('All');
  const [catVal, setCatVal] = useState('all');

  // Interactive Pagination preview
  const [page, setPage] = useState(2);

  // Interactive DataTable sort preview
  const [sortKey, setSortKey] = useState('title');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Interactive ConfirmDialog preview
  const [dialogTone, setDialogTone] = useState<'danger' | 'default' | null>(null);

  const badgeStatuses: BadgeStatus[] = [
    'registered',
    'waitlisted',
    'cancelled',
    'attended',
    'draft',
    'published',
  ];

  const previewTableColumns: DataTableColumn<EventItem>[] = [
    {
      key: 'title',
      header: 'Event',
      sortable: true,
      render: (row) => <span className="font-medium text-ink">{row.title}</span>,
    },
    {
      key: 'department',
      header: 'Dept',
      render: (row) => <span className="text-xs text-muted">{row.department}</span>,
    },
    {
      key: 'dateLabel',
      header: 'Date (IST)',
      render: (row) => <span className="tabular-nums text-xs text-ink-secondary">{row.dateLabel}</span>,
    },
    {
      key: 'enrolledCount',
      header: 'Seats',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className="tabular-nums text-xs font-medium text-ink">
          {row.enrolledCount} / {row.capacity}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const sortedTableRows = [...sampleEvents.slice(0, 4)].sort((a, b) => {
    const mul = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'enrolledCount') {
      return (a.enrolledCount - b.enrolledCount) * mul;
    }
    return a.title.localeCompare(b.title) * mul;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 lg:px-8">
      <header className="border-b border-line pb-6">
        <p className="text-xs font-medium text-muted">Internal Dev Review · /_components</p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          EventHub component &amp; state sheet
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Every shared component rendered across its interactive, empty, loading, and error states.
          Palette tokens: <code className="text-xs">paper #071120</code>,{' '}
          <code className="text-xs">ink #F8FAFC</code>,{' '}
          <code className="text-xs">brand #60A5FA</code>,{' '}
          <code className="text-xs">accent #2563EB / #FB7185</code>.
        </p>
      </header>

      {/* 1. Navbar */}
      <section className="space-y-5">
        <SectionHeading
          title="1. Navbar"
          description="Serif wordmark on left, middle-left role links, user menu on right, and slide-down menu on mobile."
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted">Preview role:</span>
          <button
            type="button"
            onClick={() => setNavPreviewRole('student')}
            className={`h-8 rounded-[6px] border px-3 text-xs font-medium ${
              navPreviewRole === 'student'
                ? 'border-brand bg-brand-soft text-brand'
                : 'border-line bg-paper-card text-ink'
            }`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => setNavPreviewRole('admin')}
            className={`h-8 rounded-[6px] border px-3 text-xs font-medium ${
              navPreviewRole === 'admin'
                ? 'border-brand bg-brand-soft text-brand'
                : 'border-line bg-paper-card text-ink'
            }`}
          >
            Admin
          </button>
        </div>

        <div className="overflow-hidden rounded-[6px] border border-line">
          <Navbar embedded previewRole={navPreviewRole} />
        </div>
      </section>

      {/* 2. StatusBadge */}
      <section className="space-y-5">
        <SectionHeading
          title="2. StatusBadge"
          description="4px corners across all six status states: registered, waitlisted, cancelled, attended, draft, published."
        />
        <div className="flex flex-wrap items-center gap-3 rounded-[6px] border border-line bg-paper-card p-5">
          {badgeStatuses.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </section>

      {/* 3. StatCard */}
      <section className="space-y-5">
        <SectionHeading
          title="3. StatCard"
          description="Default, brand, and accent metric cards with tabular numerals."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Published events"
            value={6}
            hint="1 draft pending approval"
            icon={CalendarDays}
            tone="brand"
          />
          <StatCard
            label="Near capacity"
            value={3}
            hint="12 or fewer seats remaining"
            icon={Flame}
            tone="accent"
          />
          <StatCard
            label="Registered students"
            value={20}
            hint="Across 5 departments"
            icon={Users}
          />
        </div>
      </section>

      {/* 4. EventCard */}
      <section className="space-y-5">
        <SectionHeading
          title="4. EventCard"
          description="Open seats, low-seat terracotta urgency, enrolled, waitlisted, full, draft, and cancelled states."
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <EventCard
            event={sampleEvents[3]}
            onEnroll={(ev) => toast.success(`Enrolled in ${ev.title}`)}
          />
          <EventCard
            event={sampleEvents[1]}
            onEnroll={(ev) => toast.success(`Enrolled in ${ev.title}`)}
          />
          <EventCard
            event={sampleEvents[0]}
            enrollmentStatus="registered"
            onCancelEnrollment={(ev) => toast.info(`Cancel clicked for ${ev.title}`)}
          />
          <EventCard
            event={sampleEvents[2]}
            enrollmentStatus="waitlisted"
            onCancelEnrollment={(ev) => toast.info(`Cancel clicked for ${ev.title}`)}
          />
          <EventCard
            event={sampleEvents[2]}
            onEnroll={(ev) => toast.info(`Waitlist requested for ${ev.title}`)}
          />
          <EventCard event={sampleEvents[6]} />
          <EventCard event={sampleEvents[7]} />
        </div>
      </section>

      {/* 5. SearchBar & FilterBar */}
      <section className="space-y-5">
        <SectionHeading
          title="5. SearchBar & FilterBar"
          description="6px inputs with clear button and resettable department/category filters."
        />
        <div className="flex flex-col gap-3 rounded-[6px] border border-line bg-paper-card p-5 lg:flex-row lg:items-center lg:justify-between">
          <SearchBar
            value={searchVal}
            onChange={setSearchVal}
            className="w-full lg:max-w-sm"
          />
          <FilterBar
            hasActiveFilters={searchVal !== '' || deptVal !== 'All' || catVal !== 'all'}
            onReset={() => {
              setSearchVal('');
              setDeptVal('All');
              setCatVal('all');
            }}
            groups={[
              {
                id: 'preview-dept',
                label: 'Department',
                value: deptVal,
                onChange: setDeptVal,
                options: ALL_DEPARTMENTS.map((d) => ({
                  value: d,
                  label: d === 'All' ? 'All departments' : d,
                })),
              },
              {
                id: 'preview-cat',
                label: 'Category',
                value: catVal,
                onChange: setCatVal,
                options: ALL_CATEGORIES,
              },
            ]}
          />
        </div>
      </section>

      {/* 6. DataTable & Pagination */}
      <section className="space-y-5">
        <SectionHeading
          title="6. DataTable & Pagination"
          description="Populated sortable state, skeleton loading state, empty state, and error state."
        />
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-xs font-medium text-muted">Populated &amp; sortable</p>
            <DataTable
              columns={previewTableColumns}
              data={sortedTableRows}
              rowKey={(row) => row.id}
              sortKey={sortKey}
              sortDirection={sortDir}
              onSort={(key) => {
                if (sortKey === key) {
                  setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                } else {
                  setSortKey(key);
                  setSortDir('asc');
                }
              }}
            />
            <Pagination
              className="mt-4"
              currentPage={page}
              totalItems={24}
              pageSize={6}
              onPageChange={setPage}
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-muted">Loading state (skeleton)</p>
            <DataTable
              columns={previewTableColumns}
              data={[]}
              rowKey={(row) => row.id}
              loading
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-muted">Empty state</p>
              <DataTable
                columns={previewTableColumns}
                data={[]}
                rowKey={(row) => row.id}
                emptyTitle="No matching events"
                emptyDescription="Try removing one of your active filters."
                emptyActionLabel="Reset filters"
                onEmptyAction={() => toast.info('Filters reset')}
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted">Error state</p>
              <DataTable
                columns={previewTableColumns}
                data={[]}
                rowKey={(row) => row.id}
                error="The server timed out while fetching event rosters. Try again."
                onRetry={() => toast.info('Retrying fetch...')}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Loader & EmptyState */}
      <section className="space-y-5">
        <SectionHeading
          title="7. Loader (skeletons) & EmptyState"
          description="Skeleton loaders for cards, stats, and detail pages — never spinners."
        />
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-xs font-medium text-muted">Card skeleton</p>
            <Loader variant="card" count={3} />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted">Detail skeleton</p>
            <Loader variant="detail" />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted">Standalone EmptyState</p>
            <EmptyState
              icon={SearchX}
              title="No workshops in Civil Engineering"
              description="Check back next week or view workshops across all departments."
              actionLabel="Show all departments"
              onAction={() => toast.info('Showing all departments')}
            />
          </div>
        </div>
      </section>

      {/* 8. ConfirmDialog & Toast */}
      <section className="space-y-5">
        <SectionHeading
          title="8. ConfirmDialog & Toast system"
          description="150ms dialogs for delete/cancel confirmations and non-blocking success/error/info toasts."
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3 rounded-[6px] border border-line bg-paper-card p-5">
            <p className="text-sm font-medium text-ink">ConfirmDialog triggers</p>
            <p className="text-xs text-muted">
              Every delete and enrollment cancellation opens an accessible confirmation dialog.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDialogTone('danger')}
                className="inline-flex h-9 items-center rounded-[6px] bg-rose-600 px-3.5 text-xs font-medium text-white hover:bg-rose-500"
              >
                Open danger dialog
              </button>
              <button
                type="button"
                onClick={() => setDialogTone('default')}
                className="inline-flex h-9 items-center rounded-[6px] bg-accent-fill px-3.5 text-xs font-medium text-white hover:bg-accent-fill-hover"
              >
                Open standard dialog
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-[6px] border border-line bg-paper-card p-5">
            <p className="text-sm font-medium text-ink">Toast triggers &amp; static previews</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  toast.success("You're enrolled in Intro to React Workshop", 'Sat, 5 Dec · Seminar Hall 2')
                }
                className="inline-flex h-9 items-center rounded-[6px] border border-line-strong bg-paper px-3 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                Trigger success
              </button>
              <button
                type="button"
                onClick={() => toast.error('This event is full. Try another one.')}
                className="inline-flex h-9 items-center rounded-[6px] border border-line-strong bg-paper px-3 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                Trigger error
              </button>
              <button
                type="button"
                onClick={() => toast.info('Registration closes 3 Dec, 11:59 pm')}
                className="inline-flex h-9 items-center rounded-[6px] border border-line-strong bg-paper px-3 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                Trigger info
              </button>
            </div>

            <div className="space-y-2 pt-2">
              <ToastCard
                toast={{
                  id: 'static-1',
                  variant: 'success',
                  message: "You're enrolled in Hack Night 4.0",
                  detail: 'Fri, 11 Dec - 6:00 pm · Main Auditorium',
                }}
                onDismiss={() => {}}
              />
              <ToastCard
                toast={{
                  id: 'static-2',
                  variant: 'error',
                  message: 'This event is full. Try another one.',
                }}
                onDismiss={() => {}}
              />
              <ToastCard
                toast={{
                  id: 'static-3',
                  variant: 'info',
                  message: 'Registration closes 3 Dec, 11:59 pm',
                }}
                onDismiss={() => {}}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <section className="space-y-5">
        <SectionHeading
          title="9. Footer"
          description="Quiet campus notice-board footer."
        />
        <div className="overflow-hidden rounded-[6px] border border-line">
          <Footer />
        </div>
      </section>

      <ConfirmDialog
        open={dialogTone !== null}
        title={dialogTone === 'danger' ? 'Delete "Intro to React Workshop"?' : 'Publish event notice?'}
        description={
          dialogTone === 'danger'
            ? 'This will remove the event and notify 48 enrolled students.'
            : 'Students across all departments will be able to enroll immediately.'
        }
        confirmLabel={dialogTone === 'danger' ? 'Delete event' : 'Publish event'}
        cancelLabel="Cancel"
        tone={dialogTone ?? 'default'}
        onConfirm={() => {
          toast.success(
            dialogTone === 'danger' ? 'Event deleted' : 'Event published to notice board'
          );
          setDialogTone(null);
        }}
        onCancel={() => setDialogTone(null)}
      />
    </div>
  );
}
