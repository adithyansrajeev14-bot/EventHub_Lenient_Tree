import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { signIn, isConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fromPath =
    (location.state as { from?: string } | null)?.from || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your college email and password.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const profile = await signIn(email, password);
      toast.success(`Signed in as ${profile.name}`);
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(profile.role === 'admin' ? '/admin' : '/events', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign in failed. Check your credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-md rounded-[6px] border border-line bg-paper-card p-6 backdrop-blur-md sm:p-8">
        <p className="text-xs font-medium text-muted">EventHub Account</p>
        <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Use your college email and password to enroll in events or manage campus listings.
        </p>

        {!isConfigured ? (
          <div className="mt-5 rounded-[6px] border border-line bg-paper p-3.5 text-xs text-muted space-y-1">
            <p className="font-medium text-ink">Local demo mode active</p>
            <p>
              Student: <code className="text-ink">arjun.menon@rset.ac.in</code> · Admin:{' '}
              <code className="text-ink">lakshmi.nair@rset.ac.in</code> · Password:{' '}
              <code className="text-ink">Password@123</code>
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-ink">
              College email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@rset.ac.in"
              className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-ink">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none"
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
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
          New student?{' '}
          <Link to="/register" className="inline-flex min-h-[44px] items-center font-medium text-brand hover:underline">
            Create your student account
          </Link>
        </p>
      </div>
    </div>
  );
}
