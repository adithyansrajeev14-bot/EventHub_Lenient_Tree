import React, { useEffect, useState } from 'react';
import { mapApiProfileToUser, updateStudent } from '../api/eventsApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ACADEMIC_YEARS, STUDENT_DEPARTMENTS } from '../lib/formatters';
import type { AcademicYear, Department } from '../lib/types';

export function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [department, setDepartment] = useState<Exclude<Department, 'All'>>(
    user?.department ?? 'CSE'
  );
  const [year, setYear] = useState<AcademicYear>(user?.year ?? '1st Year');

  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone ?? '');
    setDepartment(user.department);
    setYear(user.year ?? '1st Year');
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};
    if (!name.trim()) {
      nextErrors.name = 'Enter your full name.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const updatedStudent = await updateStudent(user.id, {
        name: name.trim(),
        phone: phone.trim(),
        department,
        year,
      });
      updateLocalUser(
        mapApiProfileToUser({
          id: user.id,
          role: user.role,
          email: user.email,
          register_number: updatedStudent.registerNumber,
          name: updatedStudent.name,
          phone: updatedStudent.phone,
          department: updatedStudent.department,
          year: updatedStudent.yearNumber,
          is_active: updatedStudent.active,
        })
      );
      toast.success('Profile updated', 'Your contact and department details have been saved.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not save profile changes. Try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="max-w-2xl border-b border-line pb-6">
        <p className="text-xs font-medium text-muted">Student Account</p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Profile
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Keep your contact details and department current for event certificates and team rosters.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-register" className="block text-xs font-medium text-muted">
              Register number
            </label>
            <input
              id="profile-register"
              type="text"
              value={user.registerNumber ?? 'Not assigned'}
              readOnly
              disabled
              className="mt-1.5 h-11 w-full cursor-not-allowed rounded-[6px] border border-line bg-paper-subtle px-3 text-sm tabular-nums text-muted"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-medium text-muted">
              College email
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              readOnly
              disabled
              className="mt-1.5 h-11 w-full cursor-not-allowed rounded-[6px] border border-line bg-paper-subtle px-3 text-sm text-muted"
            />
          </div>
        </div>
        <p className="text-xs text-muted">
          Register number and college email are verified by the academic office and cannot be edited here.
        </p>

        <div className="space-y-5 border-t border-line pt-5">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-ink">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none"
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-accent">{errors.name}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-xs font-medium text-ink">
              Phone number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98470 00000"
              className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm tabular-nums text-ink hover:border-line-strong focus:border-brand focus:outline-none"
            />
            {errors.phone ? (
              <p className="mt-1 text-xs text-accent">{errors.phone}</p>
            ) : null}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-dept" className="block text-xs font-medium text-ink">
                Department
              </label>
              <select
                id="profile-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value as Exclude<Department, 'All'>)}
                className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none"
              >
                {STUDENT_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-year" className="block text-xs font-medium text-ink">
                Year
              </label>
              <select
                id="profile-year"
                value={year}
                onChange={(e) => setYear(e.target.value as AcademicYear)}
                className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-[6px] bg-accent-fill px-5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-accent-fill-hover disabled:opacity-55 whitespace-nowrap shrink-0"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
