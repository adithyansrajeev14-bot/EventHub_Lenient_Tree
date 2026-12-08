import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ACADEMIC_YEARS, STUDENT_DEPARTMENTS } from '../lib/formatters';
import type { AcademicYear, Department } from '../lib/types';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerNo, setRegisterNo] = useState('');
  const [department, setDepartment] = useState<Exclude<Department, 'All'>>('CSE');
  const [year, setYear] = useState<AcademicYear>('1st Year');
  const [phone, setPhone] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password || !registerNo.trim()) {
      setError('Fill in your full name, register number, email, and password.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (phone.trim() && phone.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 10-digit phone number or leave it blank.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result = await register({
        fullName,
        email,
        password,
        registerNo,
        department,
        year,
        phone,
      });

      if (result.needsEmailConfirmation) {
        toast.info(
          'Check your college email to confirm your account',
          'Once confirmed, sign in to complete your profile.'
        );
        navigate('/login', { replace: true });
      } else {
        toast.success('Account created', 'Welcome to EventHub.');
        navigate('/events', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-lg rounded-[6px] border border-line bg-paper-card p-6 backdrop-blur-md sm:p-8">
        <p className="text-xs font-medium text-muted">Student Registration</p>
        <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink">
          Create account
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Register with your college details to enroll in campus workshops and events.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-ink">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Arjun Menon"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-no" className="block text-xs font-medium text-ink">
                Register number
              </label>
              <input
                id="reg-no"
                type="text"
                value={registerNo}
                onChange={(e) => setRegisterNo(e.target.value)}
                placeholder="RSET24CS001"
                className={`${inputClass} uppercase tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-ink">
                Phone number
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98470 00000"
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-dept" className="block text-xs font-medium text-ink">
                Department
              </label>
              <select
                id="reg-dept"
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
              <label htmlFor="reg-year" className="block text-xs font-medium text-ink">
                Year
              </label>
              <select
                id="reg-year"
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

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-ink">
              College email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@rset.ac.in"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-ink">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className={inputClass}
            />
          </div>

          {error ? (
            <p role="alert" className="text-xs font-medium text-accent">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-[6px] bg-accent-fill px-4 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-accent-fill-hover disabled:opacity-55"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
          Already registered?{' '}
          <Link to="/login" className="inline-flex min-h-[44px] items-center font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
