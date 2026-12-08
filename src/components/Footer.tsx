import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-paper-card backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <Link to="/events" className="font-serif text-base font-medium text-ink">
            EventHub
          </Link>
          <p className="mt-1 text-xs text-muted">
            Campus events notice board · CSE, ECE, EEE, ME, CE · All times in IST
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
          <Link to="/events" className="inline-flex min-h-[44px] items-center hover:text-ink whitespace-nowrap">
            Events
          </Link>
          <Link to="/my-enrollments" className="inline-flex min-h-[44px] items-center hover:text-ink whitespace-nowrap">
            My Enrollments
          </Link>
          <Link to="/profile" className="inline-flex min-h-[44px] items-center hover:text-ink whitespace-nowrap">
            Profile
          </Link>
          <Link to="/admin" className="inline-flex min-h-[44px] items-center hover:text-ink whitespace-nowrap">
            Admin Desk
          </Link>
        </div>
      </div>
    </footer>
  );
}
