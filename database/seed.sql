-- EventHub Seed Script (Supabase / PostgreSQL)
-- Re-runnable: cleans existing seed rows by fixed UUIDs before re-inserting.
-- Password for all seeded accounts: Password@123

BEGIN;

SET LOCAL search_path = public, auth, extensions;

-- 1. Clean up any previously seeded records in safe foreign-key order
DELETE FROM public.enrollments
WHERE event_id IN (
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000004',
  '10000000-0000-4000-8000-000000000005',
  '10000000-0000-4000-8000-000000000006',
  '10000000-0000-4000-8000-000000000007',
  '10000000-0000-4000-8000-000000000008'
)
OR student_id IN (
  '00000000-0000-4000-b000-000000000001',
  '00000000-0000-4000-b000-000000000002',
  '00000000-0000-4000-b000-000000000003',
  '00000000-0000-4000-b000-000000000004',
  '00000000-0000-4000-b000-000000000005',
  '00000000-0000-4000-b000-000000000006',
  '00000000-0000-4000-b000-000000000007',
  '00000000-0000-4000-b000-000000000008',
  '00000000-0000-4000-b000-000000000009',
  '00000000-0000-4000-b000-000000000010',
  '00000000-0000-4000-b000-000000000011',
  '00000000-0000-4000-b000-000000000012',
  '00000000-0000-4000-b000-000000000013',
  '00000000-0000-4000-b000-000000000014',
  '00000000-0000-4000-b000-000000000015',
  '00000000-0000-4000-b000-000000000016',
  '00000000-0000-4000-b000-000000000017',
  '00000000-0000-4000-b000-000000000018',
  '00000000-0000-4000-b000-000000000019',
  '00000000-0000-4000-b000-000000000020'
);

DELETE FROM public.events
WHERE id IN (
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000004',
  '10000000-0000-4000-8000-000000000005',
  '10000000-0000-4000-8000-000000000006',
  '10000000-0000-4000-8000-000000000007',
  '10000000-0000-4000-8000-000000000008'
);

DELETE FROM public.profiles
WHERE id IN (
  '00000000-0000-4000-a000-000000000001',
  '00000000-0000-4000-a000-000000000002',
  '00000000-0000-4000-b000-000000000001',
  '00000000-0000-4000-b000-000000000002',
  '00000000-0000-4000-b000-000000000003',
  '00000000-0000-4000-b000-000000000004',
  '00000000-0000-4000-b000-000000000005',
  '00000000-0000-4000-b000-000000000006',
  '00000000-0000-4000-b000-000000000007',
  '00000000-0000-4000-b000-000000000008',
  '00000000-0000-4000-b000-000000000009',
  '00000000-0000-4000-b000-000000000010',
  '00000000-0000-4000-b000-000000000011',
  '00000000-0000-4000-b000-000000000012',
  '00000000-0000-4000-b000-000000000013',
  '00000000-0000-4000-b000-000000000014',
  '00000000-0000-4000-b000-000000000015',
  '00000000-0000-4000-b000-000000000016',
  '00000000-0000-4000-b000-000000000017',
  '00000000-0000-4000-b000-000000000018',
  '00000000-0000-4000-b000-000000000019',
  '00000000-0000-4000-b000-000000000020'
);

DELETE FROM auth.identities
WHERE user_id IN (
  '00000000-0000-4000-a000-000000000001',
  '00000000-0000-4000-a000-000000000002',
  '00000000-0000-4000-b000-000000000001',
  '00000000-0000-4000-b000-000000000002',
  '00000000-0000-4000-b000-000000000003',
  '00000000-0000-4000-b000-000000000004',
  '00000000-0000-4000-b000-000000000005',
  '00000000-0000-4000-b000-000000000006',
  '00000000-0000-4000-b000-000000000007',
  '00000000-0000-4000-b000-000000000008',
  '00000000-0000-4000-b000-000000000009',
  '00000000-0000-4000-b000-000000000010',
  '00000000-0000-4000-b000-000000000011',
  '00000000-0000-4000-b000-000000000012',
  '00000000-0000-4000-b000-000000000013',
  '00000000-0000-4000-b000-000000000014',
  '00000000-0000-4000-b000-000000000015',
  '00000000-0000-4000-b000-000000000016',
  '00000000-0000-4000-b000-000000000017',
  '00000000-0000-4000-b000-000000000018',
  '00000000-0000-4000-b000-000000000019',
  '00000000-0000-4000-b000-000000000020'
);

DELETE FROM auth.users
WHERE id IN (
  '00000000-0000-4000-a000-000000000001',
  '00000000-0000-4000-a000-000000000002',
  '00000000-0000-4000-b000-000000000001',
  '00000000-0000-4000-b000-000000000002',
  '00000000-0000-4000-b000-000000000003',
  '00000000-0000-4000-b000-000000000004',
  '00000000-0000-4000-b000-000000000005',
  '00000000-0000-4000-b000-000000000006',
  '00000000-0000-4000-b000-000000000007',
  '00000000-0000-4000-b000-000000000008',
  '00000000-0000-4000-b000-000000000009',
  '00000000-0000-4000-b000-000000000010',
  '00000000-0000-4000-b000-000000000011',
  '00000000-0000-4000-b000-000000000012',
  '00000000-0000-4000-b000-000000000013',
  '00000000-0000-4000-b000-000000000014',
  '00000000-0000-4000-b000-000000000015',
  '00000000-0000-4000-b000-000000000016',
  '00000000-0000-4000-b000-000000000017',
  '00000000-0000-4000-b000-000000000018',
  '00000000-0000-4000-b000-000000000019',
  '00000000-0000-4000-b000-000000000020'
);

-- 2. Stage seed users (2 admins + 20 students) in a temporary table
CREATE TEMP TABLE seed_users (
  id uuid NOT NULL,
  role text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  register_number text,
  department text NOT NULL,
  year integer,
  phone text NOT NULL,
  is_active boolean NOT NULL
) ON COMMIT DROP;

INSERT INTO seed_users (id, role, name, email, register_number, department, year, phone, is_active) VALUES
  -- 2 Admins
  ('00000000-0000-4000-a000-000000000001', 'admin', 'Dr. Lakshmi Nair',     'lakshmi.nair@rset.ac.in',     NULL,           'CSE', NULL, '+91 98470 10001', true),
  ('00000000-0000-4000-a000-000000000002', 'admin', 'Prof. Rajesh Menon',   'rajesh.menon@rset.ac.in',     NULL,           'ECE', NULL, '+91 98470 10002', true),

  -- 20 Students (CSE, ECE, EEE, ME, CE; years 1 to 4)
  ('00000000-0000-4000-b000-000000000001', 'student', 'Arjun Menon',        'arjun.menon@rset.ac.in',      'RSET24CS001',  'CSE', 3,    '+91 98470 11201', true),
  ('00000000-0000-4000-b000-000000000002', 'student', 'Devika Krishnan',    'devika.k@rset.ac.in',         'RSET23CS014',  'CSE', 4,    '+91 98470 22302', true),
  ('00000000-0000-4000-b000-000000000003', 'student', 'Muhammed Anas',      'm.anas@rset.ac.in',           'RSET23EC008',  'ECE', 4,    '+91 94471 34003', true),
  ('00000000-0000-4000-b000-000000000004', 'student', 'Athira Pillai',      'athira.pillai@rset.ac.in',    'RSET24CE019',  'CE',  3,    '+91 98952 45104', true),
  ('00000000-0000-4000-b000-000000000005', 'student', 'Rohit Thomas',       'rohit.thomas@rset.ac.in',     'RSET23ME041',  'ME',  4,    '+91 97450 56205', true),
  ('00000000-0000-4000-b000-000000000006', 'student', 'Sneha George',       'sneha.george@rset.ac.in',     'RSET24EC033',  'ECE', 3,    '+91 94950 67306', true),
  ('00000000-0000-4000-b000-000000000007', 'student', 'Vishnu Prasad',      'vishnu.prasad@rset.ac.in',    'RSET23ME052',  'ME',  4,    '+91 98461 78407', true),
  ('00000000-0000-4000-b000-000000000008', 'student', 'Fathima Ashraf',     'fathima.ashraf@rset.ac.in',   'RSET25CS044',  'CSE', 2,    '+91 99472 89508', true),
  ('00000000-0000-4000-b000-000000000009', 'student', 'Nithin Raj',         'nithin.raj@rset.ac.in',       'RSET24EE012',  'EEE', 3,    '+91 96331 90609', true),
  ('00000000-0000-4000-b000-000000000010', 'student', 'Gopika Warrier',     'gopika.w@rset.ac.in',         'RSET25EC021',  'ECE', 2,    '+91 98475 10710', true),
  ('00000000-0000-4000-b000-000000000011', 'student', 'Abhijith K.',        'abhijith.k@rset.ac.in',       'RSET23CE027',  'CE',  4,    '+91 94462 21811', true),
  ('00000000-0000-4000-b000-000000000012', 'student', 'Anjali Mathew',      'anjali.mathew@rset.ac.in',    'RSET25CS005',  'CSE', 2,    '+91 95670 32912', true),
  ('00000000-0000-4000-b000-000000000013', 'student', 'Pranav Das',         'pranav.das@rset.ac.in',       'RSET24ME016',  'ME',  3,    '+91 97442 43013', true),
  ('00000000-0000-4000-b000-000000000014', 'student', 'Keerthana Biju',     'keerthana.biju@rset.ac.in',   'RSET23EE038',  'EEE', 4,    '+91 98951 54114', true),
  ('00000000-0000-4000-b000-000000000015', 'student', 'Vivek Kurian',       'vivek.kurian@rset.ac.in',     'RSET25ME009',  'ME',  2,    '+91 94970 65215', true),
  ('00000000-0000-4000-b000-000000000016', 'student', 'Harsha Mohan',       'harsha.mohan@rset.ac.in',     'RSET24CS061',  'CSE', 3,    '+91 98478 76316', true),
  ('00000000-0000-4000-b000-000000000017', 'student', 'Nandana Nair',       'nandana.nair@rset.ac.in',     'RSET26CE034',  'CE',  1,    '+91 99460 87417', true),
  ('00000000-0000-4000-b000-000000000018', 'student', 'Siddharth Menon',    'siddharth.m@rset.ac.in',      'RSET23EC047',  'ECE', 4,    '+91 97461 98518', true),
  ('00000000-0000-4000-b000-000000000019', 'student', 'Aswathy Ramesh',     'aswathy.r@rset.ac.in',        'RSET26EE015',  'EEE', 1,    '+91 96452 10619', true),
  ('00000000-0000-4000-b000-000000000020', 'student', 'Yadhu Krishnan',     'yadhu.k@rset.ac.in',          'RSET24CS053',  'CSE', 3,    '+91 98473 21720', false);

-- 3. Insert into auth.users with bcrypt password 'Password@123'
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
SELECT
  '00000000-0000-0000-0000-000000000000'::uuid,
  su.id,
  'authenticated',
  'authenticated',
  su.email,
  crypt('Password@123', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('name', su.name, 'role', su.role),
  now(),
  now(),
  '',
  '',
  '',
  ''
FROM seed_users su;

-- 4. Insert matching auth.identities rows so email/password sign-in works
INSERT INTO auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  gen_random_uuid(),
  su.id,
  su.id::text,
  jsonb_build_object(
    'sub', su.id::text,
    'email', su.email,
    'email_verified', true,
    'phone_verified', false
  ),
  'email',
  now(),
  now(),
  now()
FROM seed_users su;

-- 5. Insert or update public.profiles
INSERT INTO public.profiles (
  id,
  role,
  name,
  email,
  register_number,
  department,
  year,
  phone,
  is_active
)
SELECT
  su.id,
  su.role,
  su.name,
  su.email,
  su.register_number,
  su.department,
  su.year,
  su.phone,
  su.is_active
FROM seed_users su
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  register_number = EXCLUDED.register_number,
  department = EXCLUDED.department,
  year = EXCLUDED.year,
  phone = EXCLUDED.phone,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- 6. Insert 8 events across all 6 categories in IST (+05:30)
-- Includes: 1 nearly full (20 cap / 18 registered), 1 full (8 cap / 8 registered),
-- 1 Draft, 1 Cancelled, and 1 Completed (past date relative to 2026-12-08).
INSERT INTO public.events (
  id,
  title,
  description,
  category,
  department,
  venue,
  start_at,
  end_at,
  registration_deadline,
  capacity,
  status,
  banner_url,
  created_by
) VALUES
  (
    '10000000-0000-4000-8000-000000000001',
    'Intro to React Workshop',
    'Hands-on session covering components, state hooks, and building a campus notice board. Bring a laptop with Node.js 20+ installed.',
    'workshop',
    'CSE',
    'Seminar Hall 2',
    '2026-12-12 10:00:00+05:30',
    '2026-12-12 13:30:00+05:30',
    '2026-12-11 23:59:00+05:30',
    20,
    'published',
    NULL,
    '00000000-0000-4000-a000-000000000001'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'Hack Night 4.0',
    'Overnight 14-hour campus product sprint solving local civic and transit challenges with alumni mentors from Kochi.',
    'hackathon',
    'CSE',
    'Main Auditorium',
    '2026-12-18 18:00:00+05:30',
    '2026-12-19 08:00:00+05:30',
    '2026-12-16 23:59:00+05:30',
    8,
    'published',
    NULL,
    '00000000-0000-4000-a000-000000000001'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'Inter-department Football',
    '7-a-side knockout tournament between CSE, ECE, EEE, ME, and CE squads. Bring college ID and shin guards.',
    'sports',
    'All',
    'College Main Ground',
    '2027-01-10 16:00:00+05:30',
    '2027-01-10 19:00:00+05:30',
    '2027-01-08 18:00:00+05:30',
    40,
    'published',
    NULL,
    '00000000-0000-4000-a000-000000000002'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'VLSI & Embedded Systems Seminar',
    'Technical talk on RTL verification flows and RISC-V chiplet architectures with engineers from Technopark.',
    'seminar',
    'ECE',
    'ECE Seminar Room',
    '2027-01-16 14:00:00+05:30',
    '2027-01-16 16:30:00+05:30',
    '2027-01-15 17:00:00+05:30',
    60,
    'published',
    NULL,
    '00000000-0000-4000-a000-000000000002'
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    'Sargam Acoustic & Literary Evening',
    'Unplugged Malayalam and indie sets, spoken word, and campus photography showcase near the banyan courtyard.',
    'cultural',
    'All',
    'Open Air Theatre',
    '2027-01-24 17:30:00+05:30',
    '2027-01-24 20:30:00+05:30',
    '2027-01-22 23:59:00+05:30',
    150,
    'published',
    NULL,
    '00000000-0000-4000-a000-000000000001'
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    'CAD & 3D Printing Lab',
    'Parametric part modelling and FDM slicing lab. Completed session for ME and CE batches.',
    'workshop',
    'ME',
    'CAD Studio, ME Block',
    '2026-12-05 10:00:00+05:30',
    '2026-12-05 15:00:00+05:30',
    '2026-12-03 23:59:00+05:30',
    30,
    'completed',
    NULL,
    '00000000-0000-4000-a000-000000000002'
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    'Placement Prep & Alumni Roundtable',
    'Mock interview walkthroughs and resume clinic with 2024 and 2025 graduates. Schedule awaiting final confirmation.',
    'other',
    'EEE',
    'Placement Cell Hall',
    '2027-01-28 15:30:00+05:30',
    '2027-01-28 17:30:00+05:30',
    '2027-01-27 23:59:00+05:30',
    80,
    'draft',
    NULL,
    '00000000-0000-4000-a000-000000000001'
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    'Smart Microgrid Field Visit',
    'Substation and rooftop solar inverter telemetry walk-through. Cancelled due to scheduled KSEB feeder maintenance.',
    'other',
    'EEE',
    'Main Gate Assembly',
    '2027-01-31 09:00:00+05:30',
    '2027-01-31 12:30:00+05:30',
    '2027-01-28 17:00:00+05:30',
    35,
    'cancelled',
    NULL,
    '00000000-0000-4000-a000-000000000002'
  );

-- 7. Insert 41 enrollments respecting capacity:
--    Event 1 (Intro to React Workshop): 18 registered + 1 cancelled (capacity 20 -> 18/20 nearly full)
--    Event 2 (Hack Night 4.0):           8 registered (capacity 8 -> 8/8 full)
--    Event 3 (Inter-dept Football):      3 registered + 1 cancelled (capacity 40)
--    Event 4 (VLSI Seminar):             2 registered (capacity 60)
--    Event 5 (Sargam Cultural):          2 registered (capacity 150)
--    Event 6 (CAD Lab - Completed):      4 attended + 1 cancelled (capacity 30)
--    Event 8 (Smart Microgrid - Cancel): 1 cancelled (capacity 35)
INSERT INTO public.enrollments (event_id, student_id, status, enrolled_at) VALUES
  -- Event 1: 18 registered + 1 cancelled = 19 rows
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000001', 'registered', '2026-12-06 10:15:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000002', 'registered', '2026-12-06 10:42:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000003', 'registered', '2026-12-06 11:05:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000004', 'registered', '2026-12-06 11:30:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000005', 'registered', '2026-12-06 12:10:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000006', 'registered', '2026-12-06 14:20:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000007', 'registered', '2026-12-06 15:05:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000008', 'registered', '2026-12-06 16:40:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000009', 'registered', '2026-12-06 18:12:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000010', 'registered', '2026-12-07 09:05:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000011', 'registered', '2026-12-07 09:45:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000012', 'registered', '2026-12-07 10:30:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000013', 'registered', '2026-12-07 11:18:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000014', 'registered', '2026-12-07 13:50:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000015', 'registered', '2026-12-07 15:22:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000016', 'registered', '2026-12-07 17:40:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000017', 'registered', '2026-12-08 08:55:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000018', 'registered', '2026-12-08 09:30:00+05:30'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000019', 'cancelled',  '2026-12-07 20:10:00+05:30'),

  -- Event 2: 8 registered (capacity 8 -> full)
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000001', 'registered', '2026-12-06 12:00:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000002', 'registered', '2026-12-06 14:15:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000003', 'registered', '2026-12-06 18:15:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000008', 'registered', '2026-12-07 09:18:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000014', 'registered', '2026-12-07 18:50:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000016', 'registered', '2026-12-07 21:30:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000018', 'registered', '2026-12-08 07:20:00+05:30'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000012', 'registered', '2026-12-08 09:00:00+05:30'),

  -- Event 3: 3 registered + 1 cancelled = 4 rows
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000004', 'registered', '2026-12-07 15:20:00+05:30'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000005', 'registered', '2026-12-07 16:05:00+05:30'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000011', 'registered', '2026-12-08 10:15:00+05:30'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000020', 'cancelled',  '2026-12-06 19:00:00+05:30'),

  -- Event 4: 2 registered
  ('10000000-0000-4000-8000-000000000004', '00000000-0000-4000-b000-000000000003', 'registered', '2026-12-07 09:45:00+05:30'),
  ('10000000-0000-4000-8000-000000000004', '00000000-0000-4000-b000-000000000006', 'registered', '2026-12-07 16:10:00+05:30'),

  -- Event 5: 2 registered
  ('10000000-0000-4000-8000-000000000005', '00000000-0000-4000-b000-000000000010', 'registered', '2026-12-07 11:40:00+05:30'),
  ('10000000-0000-4000-8000-000000000005', '00000000-0000-4000-b000-000000000017', 'registered', '2026-12-08 10:05:00+05:30'),

  -- Event 6 (Completed past event): 4 attended + 1 cancelled = 5 rows
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000001', 'attended',   '2026-11-29 09:05:00+05:30'),
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000005', 'attended',   '2026-12-01 10:00:00+05:30'),
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000007', 'attended',   '2026-11-30 20:50:00+05:30'),
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000013', 'attended',   '2026-12-01 15:30:00+05:30'),
  ('10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000015', 'cancelled',  '2026-12-02 14:15:00+05:30'),

  -- Event 8 (Cancelled event): 1 cancelled row
  ('10000000-0000-4000-8000-000000000008', '00000000-0000-4000-b000-000000000001', 'cancelled',  '2026-12-04 09:10:00+05:30');

COMMIT;
