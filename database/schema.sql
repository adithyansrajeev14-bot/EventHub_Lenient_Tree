-- EventHub Supabase / PostgreSQL Schema
-- Matches the tables and columns populated by database/seed.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  register_number text UNIQUE,
  department text NOT NULL CHECK (department IN ('CSE', 'ECE', 'EEE', 'ME', 'CE')),
  year integer CHECK (year BETWEEN 1 AND 4),
  phone text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('workshop', 'hackathon', 'seminar', 'cultural', 'sports', 'other')),
  department text NOT NULL DEFAULT 'All' CHECK (department IN ('CSE', 'ECE', 'EEE', 'ME', 'CE', 'All')),
  venue text NOT NULL,
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  registration_deadline timestamptz NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  banner_url text,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT events_end_after_start CHECK (end_at > start_at),
  CONSTRAINT events_deadline_before_start CHECK (registration_deadline <= start_at)
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled', 'attended')),
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT enrollments_unique_student_event UNIQUE (event_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_events_status_start ON public.events (status, start_at);
CREATE INDEX IF NOT EXISTS idx_enrollments_event ON public.enrollments (event_id, status);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON public.enrollments (student_id, status);

-- Enable Row Level Security on all tables.
-- All mutations and privileged queries run through the Express API using SUPABASE_SECRET_KEY.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS events_select_public ON public.events;
CREATE POLICY events_select_public
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (status <> 'draft');

DROP POLICY IF EXISTS enrollments_select_own ON public.enrollments;
CREATE POLICY enrollments_select_own
  ON public.enrollments
  FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

-- Explicit least-privilege grants (fixes 42501 permission denied when default privileges are absent)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON TABLE public.profiles, public.events, public.enrollments TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT SELECT ON TABLE public.events TO anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT SELECT ON TABLE public.enrollments TO authenticated;

