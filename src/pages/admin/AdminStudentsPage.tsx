import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  createStudent,
  deactivateStudent,
  fetchStudents,
  updateStudent,
  type StudentFormPayload,
} from '../../api/eventsApi';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '../../components/DataTable';
import { FilterBar } from '../../components/FilterBar';
import { Pagination } from '../../components/Pagination';
import { SearchBar } from '../../components/SearchBar';
import { useToast } from '../../context/ToastContext';
import { ACADEMIC_YEARS, ALL_DEPARTMENTS, STUDENT_DEPARTMENTS } from '../../lib/formatters';
import type { AcademicYear, Department, PaginationMeta, Student } from '../../lib/types';

const PAGE_SIZE = 10;

interface StudentModalProps {
  open: boolean;
  initialStudent: Student | null;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: StudentFormPayload, existingId?: string) => Promise<void>;
}

function StudentFormModal({
  open,
  initialStudent,
  saving,
  onClose,
  onSave,
}: StudentModalProps) {
  const cleanVal = (val?: string) => (!val || val === '—' ? '' : val);

  const [registerNumber, setRegisterNumber] = useState(
    cleanVal(initialStudent?.registerNumber)
  );
  const [name, setName] = useState(initialStudent?.name ?? '');
  const [email, setEmail] = useState(initialStudent?.email ?? '');
  const [phone, setPhone] = useState(cleanVal(initialStudent?.phone));
  const [department, setDepartment] = useState<Exclude<Department, 'All'>>(
    initialStudent?.department ?? 'CSE'
  );
  const [year, setYear] = useState<AcademicYear>(initialStudent?.year ?? '3rd Year');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setRegisterNumber(cleanVal(initialStudent?.registerNumber));
    setName(initialStudent?.name ?? '');
    setEmail(initialStudent?.email ?? '');
    setPhone(cleanVal(initialStudent?.phone));
    setDepartment(initialStudent?.department ?? 'CSE');
    setYear(initialStudent?.year ?? '3rd Year');
    setErrors({});
  }, [initialStudent, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!registerNumber.trim()) next.registerNumber = 'Enter register number (e.g. RSET24CS001).';
    if (!name.trim()) next.name = 'Enter student full name.';
    if (!email.trim() || !email.includes('@')) next.email = 'Enter a valid college email.';
    if (phone.replace(/\D/g, '').length < 10) next.phone = 'Enter a 10-digit phone number.';

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    await onSave(
      { registerNumber, name, email, phone, department, year },
      initialStudent?.id
    );
  };

  const inputClass =
    'mt-1 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink focus:border-brand focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030914]/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      onClick={() => !saving && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-[6px] border border-line-strong bg-[#0E203D]/95 p-6 shadow-dialog backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
          <h2 id="student-modal-title" className="font-serif text-xl font-medium text-ink">
            {initialStudent ? 'Edit student' : 'Add student'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="-mr-2 -mt-1 flex h-11 w-11 items-center justify-center rounded-[6px] text-muted hover:bg-paper-subtle hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-reg" className="block text-xs font-medium text-ink">
                Register number
              </label>
              <input
                id="stu-reg"
                type="text"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                placeholder="RSET24CS001"
                className={`${inputClass} uppercase tabular-nums`}
              />
              {errors.registerNumber ? (
                <p className="mt-1 text-xs text-accent">{errors.registerNumber}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="stu-name" className="block text-xs font-medium text-ink">
                Full name
              </label>
              <input
                id="stu-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
              {errors.name ? <p className="mt-1 text-xs text-accent">{errors.name}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-email" className="block text-xs font-medium text-ink">
                College email
              </label>
              <input
                id="stu-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@rset.ac.in"
                className={inputClass}
              />
              {errors.email ? <p className="mt-1 text-xs text-accent">{errors.email}</p> : null}
            </div>

            <div>
              <label htmlFor="stu-phone" className="block text-xs font-medium text-ink">
                Phone
              </label>
              <input
                id="stu-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98470 00000"
                className={`${inputClass} tabular-nums`}
              />
              {errors.phone ? <p className="mt-1 text-xs text-accent">{errors.phone}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-dept" className="block text-xs font-medium text-ink">
                Department
              </label>
              <select
                id="stu-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value as Exclude<Department, 'All'>)}
                className={inputClass}
              >
                {STUDENT_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="stu-year" className="block text-xs font-medium text-ink">
                Year
              </label>
              <select
                id="stu-year"
                value={year}
                onChange={(e) => setYear(e.target.value as AcademicYear)}
                className={inputClass}
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="inline-flex h-11 items-center rounded-[6px] border border-line-strong bg-paper px-4 text-xs font-medium text-ink hover:bg-paper-subtle"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center rounded-[6px] bg-accent-fill px-4 text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover disabled:opacity-55"
            >
              {saving ? 'Saving...' : initialStudent ? 'Save changes' : 'Add student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminStudentsPage() {
  const toast = useToast();

  const [students, setStudents] = useState<Student[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [yearFilter, setYearFilter] = useState('all');
  const [sortKey, setSortKey] = useState<'name' | 'registerNumber'>('registerNumber');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [savingStudent, setSavingStudent] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState<Student | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchStudents({
        search: search.trim() || undefined,
        department,
        year: yearFilter,
        page,
        limit: PAGE_SIZE,
      });
      setStudents(result.students);
      setMeta(result.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch student directory.');
    } finally {
      setLoading(false);
    }
  }, [search, department, yearFilter, page]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    setPage(1);
  }, [search, department, yearFilter]);

  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      return a[sortKey].localeCompare(b[sortKey]) * mul;
    });
  }, [students, sortKey, sortDir]);

  const handleSort = (key: string) => {
    if (key !== 'name' && key !== 'registerNumber') return;
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleSaveStudent = async (payload: StudentFormPayload, existingId?: string) => {
    setSavingStudent(true);
    try {
      if (existingId) {
        const updated = await updateStudent(existingId, payload);
        setStudents((prev) => prev.map((s) => (s.id === existingId ? updated : s)));
        toast.success(`Updated ${updated.name}`);
      } else {
        const created = await createStudent(payload);
        toast.success(`Added ${created.name} (${created.registerNumber})`);
        await loadStudents();
      }
      setModalOpen(false);
      setEditingStudent(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save student record.');
    } finally {
      setSavingStudent(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setDeactivating(true);
    try {
      const updated = await deactivateStudent(deactivateTarget.id);
      setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      toast.info(`Deactivated ${updated.name}`);
      setDeactivateTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not deactivate student.');
    } finally {
      setDeactivating(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setDepartment('All');
    setYearFilter('all');
  };

  const hasFilters = search !== '' || department !== 'All' || yearFilter !== 'all';

  const columns: DataTableColumn<Student>[] = [
    {
      key: 'registerNumber',
      header: 'Register No.',
      sortable: true,
      render: (row) => (
        <span className="font-medium tabular-nums text-ink">{row.registerNumber}</span>
      ),
    },
    {
      key: 'name',
      header: 'Student',
      sortable: true,
      render: (row) => (
        <div>
          <Link
            to={`/admin/students/${row.id}`}
            className="font-medium text-ink hover:text-brand"
          >
            {row.name}
          </Link>
          <p className="text-xs text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Dept',
      render: (row) => <span className="text-xs font-medium text-ink">{row.department}</span>,
    },
    {
      key: 'year',
      header: 'Year',
      render: (row) => <span className="text-xs text-ink-secondary">{row.year}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) =>
        row.active ? (
          <span className="inline-flex rounded-[4px] border border-brand/35 bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">
            Active
          </span>
        ) : (
          <span className="inline-flex rounded-[4px] border border-line bg-paper-subtle px-2 py-0.5 text-xs font-medium text-muted">
            Deactivated
          </span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5 text-xs font-medium whitespace-nowrap">
          <Link to={`/admin/students/${row.id}`} className="inline-flex min-h-[44px] items-center px-2 text-brand hover:underline">
            History
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingStudent(row);
              setModalOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center px-2 text-ink-secondary hover:text-ink"
          >
            Edit
          </button>
          {row.active ? (
            <button
              type="button"
              onClick={() => setDeactivateTarget(row)}
              className="inline-flex min-h-[44px] items-center px-2 text-accent hover:underline"
            >
              Deactivate
            </button>
          ) : (
            <span className="px-2 text-muted">—</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted">Admin Desk · Directory</p>
          <h1 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Students
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingStudent(null);
            setModalOpen(true);
          }}
          className="inline-flex h-11 items-center gap-1.5 rounded-[6px] bg-accent-fill px-4 text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
          Add student
        </button>
      </header>

      <section className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, register no., or email..."
          className="w-full lg:max-w-xs"
        />
        <FilterBar
          hasActiveFilters={hasFilters}
          onReset={resetFilters}
          groups={[
            {
              id: 'stu-dept',
              label: 'Department',
              value: department,
              onChange: setDepartment,
              options: ALL_DEPARTMENTS.map((d) => ({
                value: d,
                label: d === 'All' ? 'All departments' : d,
              })),
            },
            {
              id: 'stu-year',
              label: 'Year',
              value: yearFilter,
              onChange: setYearFilter,
              options: [
                { value: 'all', label: 'All years' },
                ...ACADEMIC_YEARS.map((y) => ({ value: y, label: y })),
              ],
            },
          ]}
        />
      </section>

      <section className="mt-5">
        <DataTable
          columns={columns}
          data={sortedStudents}
          rowKey={(row) => row.id}
          loading={loading}
          error={error}
          onRetry={loadStudents}
          sortKey={sortKey}
          sortDirection={sortDir}
          onSort={handleSort}
          emptyTitle="No matching students"
          emptyDescription="Try clearing your search or choosing another department or year."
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

      <StudentFormModal
        open={modalOpen}
        initialStudent={editingStudent}
        saving={savingStudent}
        onClose={() => {
          setModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Deactivate student account?"
        description={
          deactivateTarget
            ? `${deactivateTarget.name} (${deactivateTarget.registerNumber}) will no longer be able to enroll in upcoming events. Existing records remain intact.`
            : ''
        }
        confirmLabel="Deactivate"
        cancelLabel="Keep active"
        tone="danger"
        loading={deactivating}
        onConfirm={handleConfirmDeactivate}
        onCancel={() => setDeactivateTarget(null)}
      />
    </div>
  );
}
