import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../lib/types';

interface NavbarProps {
  previewRole?: UserRole;
  embedded?: boolean;
}

export function Navbar({ previewRole, embedded = false }: NavbarProps) {
  const { user, role: authRole, signOut } = useAuth();
  const activeRole = previewRole ?? authRole;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinks =
    activeRole === 'admin'
      ? [
          { to: '/admin', label: 'Overview', end: true },
          { to: '/admin/events', label: 'Events', end: false },
          { to: '/admin/students', label: 'Students', end: false },
          { to: '/events', label: 'Notice Board', end: false },
        ]
      : activeRole === 'student'
      ? [
          { to: '/events', label: 'Events', end: false },
          { to: '/my-enrollments', label: 'My Enrollments', end: false },
          { to: '/profile', label: 'Profile', end: false },
        ]
      : [{ to: '/events', label: 'Events', end: false }];

  const handleSignOut = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    navigate('/login');
  };

  const displayName =
    previewRole === 'admin'
      ? 'Dr. Lakshmi Nair'
      : previewRole === 'student'
      ? 'Arjun Menon'
      : user?.name ?? '';

  const displayMeta =
    activeRole === 'admin'
      ? 'Admin'
      : user?.registerNumber
      ? `${user.registerNumber} · ${user.department}`
      : user?.department ?? 'Student';

  const isAuthenticated = Boolean(previewRole || user);

  return (
    <header
      className={`${
        embedded ? 'relative' : 'sticky top-0 z-40'
      } border-b border-line bg-white/[0.06] backdrop-blur-md`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to={activeRole === 'admin' ? '/admin' : '/events'}
            className="font-serif text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            EventHub
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `border-b-2 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'border-brand text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <div className="relative hidden md:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-line bg-paper-card px-3 text-sm font-medium text-ink hover:border-line-strong whitespace-nowrap shrink-0"
              >
                <UserRound className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} aria-hidden="true" />
                <span className="max-w-[150px] truncate">{displayName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} aria-hidden="true" />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-60 rounded-[6px] border border-line-strong bg-[#0B1930] p-1.5 shadow-dialog"
                >
                  <div className="border-b border-line px-2.5 py-2">
                    <p className="text-sm font-medium text-ink">{displayName}</p>
                    <p className="text-xs text-muted">{displayMeta}</p>
                  </div>

                  {activeRole === 'student' ? (
                    <div className="border-b border-line py-1.5">
                      <Link
                        to="/profile"
                        role="menuitem"
                        className="block rounded-[4px] px-2.5 py-1.5 text-sm text-ink hover:bg-paper-subtle"
                      >
                        Edit profile
                      </Link>
                    </div>
                  ) : null}

                  <div className="pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex min-h-[44px] w-full items-center gap-2 rounded-[4px] px-2.5 py-2 text-left text-sm text-ink hover:bg-paper-subtle"
                    >
                      <LogOut className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                      Sign out
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex h-9 items-center rounded-[6px] border border-line-strong bg-paper-card px-3.5 text-xs font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex h-9 items-center rounded-[6px] bg-accent-fill px-3.5 text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover whitespace-nowrap shrink-0"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-line bg-paper-card text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Simple slide-down mobile menu */}
      <div
        className={`overflow-hidden border-t border-line bg-[#0B1930]/95 backdrop-blur-md transition-all duration-150 md:hidden ${
          mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 border-t-0 opacity-0'
        }`}
      >
        <div className="space-y-3 px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center rounded-[6px] px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-brand-soft text-brand'
                      : 'text-ink hover:bg-paper-subtle'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {isAuthenticated ? (
            <div className="border-t border-line pt-3">
              <p className="px-3 text-xs font-medium text-ink">{displayName}</p>
              <p className="px-3 text-xs text-muted">{displayMeta}</p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-line-strong bg-paper px-3 text-xs font-medium text-ink hover:bg-paper-subtle"
              >
                <LogOut className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                Sign out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-line-strong bg-paper text-xs font-medium text-ink"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-accent-fill text-xs font-medium text-[#FAF8F4] hover:bg-accent-fill-hover"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
