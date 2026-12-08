const DEFAULT_DEMO_PASSWORD = 'Password@123';

function createInitialData() {
  const profiles = [
    // 2 Admins
    {
      id: '00000000-0000-4000-a000-000000000001',
      role: 'admin',
      name: 'Dr. Lakshmi Nair',
      email: 'lakshmi.nair@rset.ac.in',
      register_number: null,
      department: 'CSE',
      year: null,
      phone: '+91 98470 10001',
      is_active: true,
      created_at: '2026-11-01T09:00:00.000Z',
      updated_at: '2026-11-01T09:00:00.000Z',
    },
    {
      id: '00000000-0000-4000-a000-000000000002',
      role: 'admin',
      name: 'Prof. Rajesh Menon',
      email: 'rajesh.menon@rset.ac.in',
      register_number: null,
      department: 'ECE',
      year: null,
      phone: '+91 98470 10002',
      is_active: true,
      created_at: '2026-11-01T09:00:00.000Z',
      updated_at: '2026-11-01T09:00:00.000Z',
    },
    // 20 Students
    { id: '00000000-0000-4000-b000-000000000001', role: 'student', name: 'Arjun Menon', email: 'arjun.menon@rset.ac.in', register_number: 'RSET24CS001', department: 'CSE', year: 3, phone: '+91 98470 11201', is_active: true },
    { id: '00000000-0000-4000-b000-000000000002', role: 'student', name: 'Devika Krishnan', email: 'devika.k@rset.ac.in', register_number: 'RSET23CS014', department: 'CSE', year: 4, phone: '+91 98470 22302', is_active: true },
    { id: '00000000-0000-4000-b000-000000000003', role: 'student', name: 'Muhammed Anas', email: 'm.anas@rset.ac.in', register_number: 'RSET23EC008', department: 'ECE', year: 4, phone: '+91 94471 34003', is_active: true },
    { id: '00000000-0000-4000-b000-000000000004', role: 'student', name: 'Athira Pillai', email: 'athira.pillai@rset.ac.in', register_number: 'RSET24CE019', department: 'CE', year: 3, phone: '+91 98952 45104', is_active: true },
    { id: '00000000-0000-4000-b000-000000000005', role: 'student', name: 'Rohit Thomas', email: 'rohit.thomas@rset.ac.in', register_number: 'RSET23ME041', department: 'ME', year: 4, phone: '+91 97450 56205', is_active: true },
    { id: '00000000-0000-4000-b000-000000000006', role: 'student', name: 'Sneha George', email: 'sneha.george@rset.ac.in', register_number: 'RSET24EC033', department: 'ECE', year: 3, phone: '+91 94950 67306', is_active: true },
    { id: '00000000-0000-4000-b000-000000000007', role: 'student', name: 'Vishnu Prasad', email: 'vishnu.prasad@rset.ac.in', register_number: 'RSET23ME052', department: 'ME', year: 4, phone: '+91 98461 78407', is_active: true },
    { id: '00000000-0000-4000-b000-000000000008', role: 'student', name: 'Fathima Ashraf', email: 'fathima.ashraf@rset.ac.in', register_number: 'RSET25CS044', department: 'CSE', year: 2, phone: '+91 99472 89508', is_active: true },
    { id: '00000000-0000-4000-b000-000000000009', role: 'student', name: 'Nithin Raj', email: 'nithin.raj@rset.ac.in', register_number: 'RSET24EE012', department: 'EEE', year: 3, phone: '+91 96331 90609', is_active: true },
    { id: '00000000-0000-4000-b000-000000000010', role: 'student', name: 'Gopika Warrier', email: 'gopika.w@rset.ac.in', register_number: 'RSET25EC021', department: 'ECE', year: 2, phone: '+91 98475 10710', is_active: true },
    { id: '00000000-0000-4000-b000-000000000011', role: 'student', name: 'Abhijith K.', email: 'abhijith.k@rset.ac.in', register_number: 'RSET23CE027', department: 'CE', year: 4, phone: '+91 94462 21811', is_active: true },
    { id: '00000000-0000-4000-b000-000000000012', role: 'student', name: 'Anjali Mathew', email: 'anjali.mathew@rset.ac.in', register_number: 'RSET25CS005', department: 'CSE', year: 2, phone: '+91 95670 32912', is_active: true },
    { id: '00000000-0000-4000-b000-000000000013', role: 'student', name: 'Pranav Das', email: 'pranav.das@rset.ac.in', register_number: 'RSET24ME016', department: 'ME', year: 3, phone: '+91 97442 43013', is_active: true },
    { id: '00000000-0000-4000-b000-000000000014', role: 'student', name: 'Keerthana Biju', email: 'keerthana.biju@rset.ac.in', register_number: 'RSET23EE038', department: 'EEE', year: 4, phone: '+91 98951 54114', is_active: true },
    { id: '00000000-0000-4000-b000-000000000015', role: 'student', name: 'Vivek Kurian', email: 'vivek.kurian@rset.ac.in', register_number: 'RSET25ME009', department: 'ME', year: 2, phone: '+91 94970 65215', is_active: true },
    { id: '00000000-0000-4000-b000-000000000016', role: 'student', name: 'Harsha Mohan', email: 'harsha.mohan@rset.ac.in', register_number: 'RSET24CS061', department: 'CSE', year: 3, phone: '+91 98478 76316', is_active: true },
    { id: '00000000-0000-4000-b000-000000000017', role: 'student', name: 'Nandana Nair', email: 'nandana.nair@rset.ac.in', register_number: 'RSET26CE034', department: 'CE', year: 1, phone: '+91 99460 87417', is_active: true },
    { id: '00000000-0000-4000-b000-000000000018', role: 'student', name: 'Siddharth Menon', email: 'siddharth.m@rset.ac.in', register_number: 'RSET23EC047', department: 'ECE', year: 4, phone: '+91 97461 98518', is_active: true },
    { id: '00000000-0000-4000-b000-000000000019', role: 'student', name: 'Aswathy Ramesh', email: 'aswathy.r@rset.ac.in', register_number: 'RSET26EE015', department: 'EEE', year: 1, phone: '+91 96452 10619', is_active: true },
    { id: '00000000-0000-4000-b000-000000000020', role: 'student', name: 'Yadhu Krishnan', email: 'yadhu.k@rset.ac.in', register_number: 'RSET24CS053', department: 'CSE', year: 3, phone: '+91 98473 21720', is_active: false },
  ].map((p) => ({
    created_at: '2026-11-01T09:00:00.000Z',
    updated_at: '2026-11-01T09:00:00.000Z',
    ...p,
  }));

  const events = [
    {
      id: '10000000-0000-4000-8000-000000000001',
      title: 'Intro to React Workshop',
      description: 'Hands-on session covering components, state hooks, and building a campus notice board. Bring a laptop with Node.js 20+ installed.',
      category: 'workshop',
      department: 'CSE',
      venue: 'Seminar Hall 2',
      start_at: '2026-12-12T10:00:00+05:30',
      end_at: '2026-12-12T13:30:00+05:30',
      registration_deadline: '2026-12-11T23:59:00+05:30',
      capacity: 20,
      status: 'published',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000001',
      created_at: '2026-12-01T09:00:00.000Z',
      updated_at: '2026-12-01T09:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000002',
      title: 'Hack Night 4.0',
      description: 'Overnight 14-hour campus product sprint solving local civic and transit challenges with alumni mentors from Kochi.',
      category: 'hackathon',
      department: 'CSE',
      venue: 'Main Auditorium',
      start_at: '2026-12-18T18:00:00+05:30',
      end_at: '2026-12-19T08:00:00+05:30',
      registration_deadline: '2026-12-16T23:59:00+05:30',
      capacity: 8,
      status: 'published',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000001',
      created_at: '2026-12-01T09:00:00.000Z',
      updated_at: '2026-12-01T09:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000003',
      title: 'Inter-department Football',
      description: '7-a-side knockout tournament between CSE, ECE, EEE, ME, and CE squads. Bring college ID and shin guards.',
      category: 'sports',
      department: 'All',
      venue: 'College Main Ground',
      start_at: '2027-01-10T16:00:00+05:30',
      end_at: '2027-01-10T19:00:00+05:30',
      registration_deadline: '2027-01-08T18:00:00+05:30',
      capacity: 40,
      status: 'published',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000002',
      created_at: '2026-12-01T09:00:00.000Z',
      updated_at: '2026-12-01T09:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000004',
      title: 'VLSI & Embedded Systems Seminar',
      description: 'Technical talk on RTL verification flows and RISC-V chiplet architectures with engineers from Technopark.',
      category: 'seminar',
      department: 'ECE',
      venue: 'ECE Seminar Room',
      start_at: '2027-01-16T14:00:00+05:30',
      end_at: '2027-01-16T16:30:00+05:30',
      registration_deadline: '2027-01-15T17:00:00+05:30',
      capacity: 60,
      status: 'published',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000002',
      created_at: '2026-12-01T09:00:00.000Z',
      updated_at: '2026-12-01T09:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000005',
      title: 'Sargam Acoustic & Literary Evening',
      description: 'Unplugged Malayalam and indie sets, spoken word, and campus photography showcase near the banyan courtyard.',
      category: 'cultural',
      department: 'All',
      venue: 'Open Air Theatre',
      start_at: '2027-01-24T17:30:00+05:30',
      end_at: '2027-01-24T20:30:00+05:30',
      registration_deadline: '2027-01-22T23:59:00+05:30',
      capacity: 150,
      status: 'published',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000001',
      created_at: '2026-12-01T09:00:00.000Z',
      updated_at: '2026-12-01T09:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000006',
      title: 'CAD & 3D Printing Lab',
      description: 'Parametric part modelling and FDM slicing lab. Completed session for ME and CE batches.',
      category: 'workshop',
      department: 'ME',
      venue: 'CAD Studio, ME Block',
      start_at: '2026-12-05T10:00:00+05:30',
      end_at: '2026-12-05T15:00:00+05:30',
      registration_deadline: '2026-12-03T23:59:00+05:30',
      capacity: 30,
      status: 'completed',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000002',
      created_at: '2026-11-25T09:00:00.000Z',
      updated_at: '2026-12-05T16:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000007',
      title: 'Placement Prep & Alumni Roundtable',
      description: 'Mock interview walkthroughs and resume clinic with 2024 and 2025 graduates. Schedule awaiting final confirmation.',
      category: 'other',
      department: 'EEE',
      venue: 'Placement Cell Hall',
      start_at: '2027-01-28T15:30:00+05:30',
      end_at: '2027-01-28T17:30:00+05:30',
      registration_deadline: '2027-01-27T23:59:00+05:30',
      capacity: 80,
      status: 'draft',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000001',
      created_at: '2026-12-02T09:00:00.000Z',
      updated_at: '2026-12-02T09:00:00.000Z',
    },
    {
      id: '10000000-0000-4000-8000-000000000008',
      title: 'Smart Microgrid Field Visit',
      description: 'Substation and rooftop solar inverter telemetry walk-through. Cancelled due to scheduled KSEB feeder maintenance.',
      category: 'other',
      department: 'EEE',
      venue: 'Main Gate Assembly',
      start_at: '2027-01-31T09:00:00+05:30',
      end_at: '2027-01-31T12:30:00+05:30',
      registration_deadline: '2027-01-28T17:00:00+05:30',
      capacity: 35,
      status: 'cancelled',
      banner_url: null,
      created_by: '00000000-0000-4000-a000-000000000002',
      created_at: '2026-12-02T09:00:00.000Z',
      updated_at: '2026-12-03T11:00:00.000Z',
    },
  ];

  const rawEnrollments = [
    // Event 1: 18 registered + 1 cancelled
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000001', 'registered', '2026-12-06T10:15:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000002', 'registered', '2026-12-06T10:42:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000003', 'registered', '2026-12-06T11:05:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000004', 'registered', '2026-12-06T11:30:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000005', 'registered', '2026-12-06T12:10:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000006', 'registered', '2026-12-06T14:20:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000007', 'registered', '2026-12-06T15:05:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000008', 'registered', '2026-12-06T16:40:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000009', 'registered', '2026-12-06T18:12:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000010', 'registered', '2026-12-07T09:05:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000011', 'registered', '2026-12-07T09:45:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000012', 'registered', '2026-12-07T10:30:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000013', 'registered', '2026-12-07T11:18:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000014', 'registered', '2026-12-07T13:50:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000015', 'registered', '2026-12-07T15:22:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000016', 'registered', '2026-12-07T17:40:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000017', 'registered', '2026-12-08T08:55:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000018', 'registered', '2026-12-08T09:30:00+05:30'],
    ['10000000-0000-4000-8000-000000000001', '00000000-0000-4000-b000-000000000019', 'cancelled', '2026-12-07T20:10:00+05:30'],
    // Event 2: 8 registered
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000001', 'registered', '2026-12-06T12:00:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000002', 'registered', '2026-12-06T14:15:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000003', 'registered', '2026-12-06T18:15:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000008', 'registered', '2026-12-07T09:18:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000014', 'registered', '2026-12-07T18:50:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000016', 'registered', '2026-12-07T21:30:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000018', 'registered', '2026-12-08T07:20:00+05:30'],
    ['10000000-0000-4000-8000-000000000002', '00000000-0000-4000-b000-000000000012', 'registered', '2026-12-08T09:00:00+05:30'],
    // Event 3: 3 registered + 1 cancelled
    ['10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000004', 'registered', '2026-12-07T15:20:00+05:30'],
    ['10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000005', 'registered', '2026-12-07T16:05:00+05:30'],
    ['10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000011', 'registered', '2026-12-08T10:15:00+05:30'],
    ['10000000-0000-4000-8000-000000000003', '00000000-0000-4000-b000-000000000020', 'cancelled', '2026-12-06T19:00:00+05:30'],
    // Event 4: 2 registered
    ['10000000-0000-4000-8000-000000000004', '00000000-0000-4000-b000-000000000003', 'registered', '2026-12-07T09:45:00+05:30'],
    ['10000000-0000-4000-8000-000000000004', '00000000-0000-4000-b000-000000000006', 'registered', '2026-12-07T16:10:00+05:30'],
    // Event 5: 2 registered
    ['10000000-0000-4000-8000-000000000005', '00000000-0000-4000-b000-000000000010', 'registered', '2026-12-07T11:40:00+05:30'],
    ['10000000-0000-4000-8000-000000000005', '00000000-0000-4000-b000-000000000017', 'registered', '2026-12-08T10:05:00+05:30'],
    // Event 6: 4 attended + 1 cancelled
    ['10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000001', 'attended', '2026-11-29T09:05:00+05:30'],
    ['10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000005', 'attended', '2026-12-01T10:00:00+05:30'],
    ['10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000007', 'attended', '2026-11-30T20:50:00+05:30'],
    ['10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000013', 'attended', '2026-12-01T15:30:00+05:30'],
    ['10000000-0000-4000-8000-000000000006', '00000000-0000-4000-b000-000000000015', 'cancelled', '2026-12-02T14:15:00+05:30'],
    // Event 8: 1 cancelled
    ['10000000-0000-4000-8000-000000000008', '00000000-0000-4000-b000-000000000001', 'cancelled', '2026-12-04T09:10:00+05:30'],
  ];

  const enrollments = rawEnrollments.map(([event_id, student_id, status, enrolled_at], idx) => ({
    id: `20000000-0000-4000-8000-${String(idx + 1).padStart(12, '0')}`,
    event_id,
    student_id,
    status,
    enrolled_at,
    updated_at: enrolled_at,
  }));

  const authUsers = new Map();
  for (const p of profiles) {
    authUsers.set(p.id, {
      id: p.id,
      email: p.email,
      password: DEFAULT_DEMO_PASSWORD,
      user_metadata: { full_name: p.name, role: p.role },
    });
  }

  return {
    tables: {
      profiles,
      events,
      enrollments,
    },
    authUsers,
  };
}

const store = createInitialData();

function compareValues(a, b) {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === 'string' && typeof b === 'string') {
    const tA = Date.parse(a);
    const tB = Date.parse(b);
    if (!Number.isNaN(tA) && !Number.isNaN(tB) && /\d{4}-\d{2}-\d{2}/.test(a) && /\d{4}-\d{2}-\d{2}/.test(b)) {
      return tA - tB;
    }
    return a.localeCompare(b);
  }
  return a < b ? -1 : 1;
}

function hydrateRow(table, row, selectClause) {
  const cloned = { ...row };
  if (table === 'enrollments' && typeof selectClause === 'string') {
    if (selectClause.includes('event:events')) {
      const ev = store.tables.events.find((e) => e.id === row.event_id) || null;
      cloned.event = ev ? { ...ev } : null;
    }
    if (selectClause.includes('student:profiles')) {
      const st = store.tables.profiles.find((p) => p.id === row.student_id) || null;
      cloned.student = st ? { ...st } : null;
    }
  }
  return cloned;
}

class MockQueryBuilder {
  constructor(table) {
    this.table = table;
    this.op = 'select';
    this.selectClause = '*';
    this.selectOptions = {};
    this.filters = [];
    this.orders = [];
    this.limitCount = null;
    this.mode = 'many';
    this.payload = null;
  }

  select(columns = '*', options = {}) {
    if (this.op === 'select') {
      this.selectClause = columns;
      this.selectOptions = options || {};
    } else {
      this.selectClause = columns;
    }
    return this;
  }

  insert(rows) {
    this.op = 'insert';
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }

  upsert(rows) {
    this.op = 'upsert';
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }

  update(patch) {
    this.op = 'update';
    this.payload = patch;
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(col, val) {
    this.filters.push((row) => row[col] === val);
    return this;
  }

  neq(col, val) {
    this.filters.push((row) => row[col] !== val);
    return this;
  }

  in(col, vals) {
    const set = new Set(vals || []);
    this.filters.push((row) => set.has(row[col]));
    return this;
  }

  ilike(col, pattern) {
    const raw = String(pattern || '').replace(/^%|%$/g, '').replace(/\\%/g, '%').replace(/\\_/g, '_').toLowerCase();
    this.filters.push((row) => String(row[col] || '').toLowerCase().includes(raw));
    return this;
  }

  gte(col, val) {
    this.filters.push((row) => compareValues(row[col], val) >= 0);
    return this;
  }

  lte(col, val) {
    this.filters.push((row) => compareValues(row[col], val) <= 0);
    return this;
  }

  gt(col, val) {
    this.filters.push((row) => compareValues(row[col], val) > 0);
    return this;
  }

  lt(col, val) {
    this.filters.push((row) => compareValues(row[col], val) < 0);
    return this;
  }

  order(col, { ascending = true, nullsFirst } = {}) {
    this.orders.push({ col, ascending, nullsFirst });
    return this;
  }

  limit(n) {
    this.limitCount = n;
    return this;
  }

  single() {
    this.mode = 'single';
    return this;
  }

  maybeSingle() {
    this.mode = 'maybeSingle';
    return this;
  }

  _matches(row) {
    return this.filters.every((fn) => fn(row));
  }

  _execute() {
    const rows = store.tables[this.table];
    if (!rows) {
      return { data: null, error: { message: `Table ${this.table} does not exist`, code: '42P01' } };
    }

    const nowIso = new Date().toISOString();

    if (this.op === 'insert' || this.op === 'upsert') {
      const saved = [];
      for (const item of this.payload) {
        if (this.table === 'profiles') {
          const dupEmail = rows.find((r) => r.id !== item.id && r.email && item.email && r.email.toLowerCase() === item.email.toLowerCase());
          const dupReg = item.register_number && rows.find((r) => r.id !== item.id && r.register_number === item.register_number);
          if (dupEmail || dupReg) {
            return { data: null, error: { code: '23505', message: 'Duplicate key violation' } };
          }
        }
        const existingIdx = item.id ? rows.findIndex((r) => r.id === item.id) : -1;
        if (this.op === 'upsert' && existingIdx >= 0) {
          rows[existingIdx] = {
            ...rows[existingIdx],
            ...item,
            updated_at: nowIso,
          };
          saved.push({ ...rows[existingIdx] });
        } else {
          const newRow = {
            id: item.id || globalThis.crypto.randomUUID(),
            created_at: nowIso,
            updated_at: nowIso,
            ...(this.table === 'enrollments' && !item.enrolled_at ? { enrolled_at: nowIso } : {}),
            ...item,
          };
          rows.push(newRow);
          saved.push({ ...newRow });
        }
      }
      if (this.mode === 'single' || this.mode === 'maybeSingle') {
        return { data: saved[0] ?? null, error: null };
      }
      return { data: saved, error: null };
    }

    if (this.op === 'update') {
      const updated = [];
      for (let i = 0; i < rows.length; i += 1) {
        if (this._matches(rows[i])) {
          if (this.table === 'profiles') {
            const nextEmail = this.payload.email ?? rows[i].email;
            const nextReg = this.payload.register_number !== undefined ? this.payload.register_number : rows[i].register_number;
            const dupEmail = rows.find((r) => r.id !== rows[i].id && r.email && nextEmail && r.email.toLowerCase() === nextEmail.toLowerCase());
            const dupReg = nextReg && rows.find((r) => r.id !== rows[i].id && r.register_number === nextReg);
            if (dupEmail || dupReg) {
              return { data: null, error: { code: '23505', message: 'Duplicate key violation' } };
            }
          }
          rows[i] = { ...rows[i], ...this.payload, updated_at: this.payload.updated_at || nowIso };
          updated.push(hydrateRow(this.table, rows[i], this.selectClause));
        }
      }
      if (this.mode === 'single') {
        return updated[0]
          ? { data: updated[0], error: null }
          : { data: null, error: { message: 'Row not found' } };
      }
      if (this.mode === 'maybeSingle') {
        return { data: updated[0] ?? null, error: null };
      }
      return { data: updated, error: null };
    }

    if (this.op === 'delete') {
      const kept = [];
      const removed = [];
      for (const row of rows) {
        if (this._matches(row)) {
          removed.push({ ...row });
        } else {
          kept.push(row);
        }
      }
      store.tables[this.table] = kept;
      return { data: removed, error: null };
    }

    // select
    let matched = rows.filter((r) => this._matches(r));

    for (const { col, ascending, nullsFirst } of [...this.orders].reverse()) {
      matched = [...matched].sort((a, b) => {
        const va = a[col];
        const vb = b[col];
        const aNull = va === null || va === undefined;
        const bNull = vb === null || vb === undefined;
        if (aNull && bNull) return 0;
        if (aNull) return nullsFirst === false ? 1 : -1;
        if (bNull) return nullsFirst === false ? -1 : 1;
        const cmp = compareValues(va, vb);
        return ascending ? cmp : -cmp;
      });
    }

    const count = matched.length;

    if (this.limitCount !== null) {
      matched = matched.slice(0, this.limitCount);
    }

    if (this.selectOptions?.head) {
      return { data: null, count, error: null };
    }

    const hydrated = matched.map((r) => hydrateRow(this.table, r, this.selectClause));

    if (this.mode === 'single') {
      if (hydrated.length === 0) {
        return { data: null, error: { message: 'Row not found' } };
      }
      return { data: hydrated[0], count, error: null };
    }
    if (this.mode === 'maybeSingle') {
      return { data: hydrated[0] ?? null, count, error: null };
    }
    return { data: hydrated, count, error: null };
  }

  then(resolve, reject) {
    try {
      return Promise.resolve(this._execute()).then(resolve, reject);
    } catch (err) {
      return Promise.reject(err).then(resolve, reject);
    }
  }
}

export function createDemoToken(userId) {
  return `demo:${userId}`;
}

export function verifyDemoCredentials(email, password) {
  const normalized = String(email || '').trim().toLowerCase();
  for (const authUser of store.authUsers.values()) {
    if (authUser.email.toLowerCase() === normalized && authUser.password === password) {
      const profile = store.tables.profiles.find((p) => p.id === authUser.id);
      if (!profile) return null;
      return { authUser, profile };
    }
  }
  return null;
}

export function registerDemoStudent({ fullName, email, password, registerNumber, department, year, phone }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedReg = String(registerNumber || '').trim().toUpperCase();

  if (store.tables.profiles.some((p) => p.email.toLowerCase() === normalizedEmail)) {
    return { error: 'An account with this college email already exists.' };
  }
  if (normalizedReg && store.tables.profiles.some((p) => p.register_number === normalizedReg)) {
    return { error: `Register number ${normalizedReg} is already registered.` };
  }

  const id = globalThis.crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const profile = {
    id,
    role: 'student',
    name: String(fullName || '').trim(),
    email: normalizedEmail,
    register_number: normalizedReg || null,
    department: department || 'CSE',
    year: Number(year) || 1,
    phone: phone ? String(phone).trim() : null,
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  };
  store.tables.profiles.push(profile);
  store.authUsers.set(id, {
    id,
    email: normalizedEmail,
    password: String(password || DEFAULT_DEMO_PASSWORD),
    user_metadata: { full_name: profile.name, role: 'student' },
  });
  return { profile, token: createDemoToken(id) };
}

export const mockSupabaseClient = {
  from(table) {
    return new MockQueryBuilder(table);
  },
  auth: {
    async getUser(token) {
      if (typeof token !== 'string' || !token.startsWith('demo:')) {
        return { data: { user: null }, error: { message: 'Invalid token' } };
      }
      const userId = token.slice(5);
      const authUser = store.authUsers.get(userId);
      if (!authUser) {
        return { data: { user: null }, error: { message: 'User not found' } };
      }
      return { data: { user: authUser }, error: null };
    },
    admin: {
      async listUsers() {
        return { data: { users: Array.from(store.authUsers.values()) }, error: null };
      },
      async createUser({ email, password, user_metadata }) {
        const normalized = String(email || '').trim().toLowerCase();
        for (const u of store.authUsers.values()) {
          if (u.email.toLowerCase() === normalized) {
            return { data: { user: null }, error: { status: 422, message: 'User already registered' } };
          }
        }
        const id = globalThis.crypto.randomUUID();
        const user = {
          id,
          email: normalized,
          password: password || DEFAULT_DEMO_PASSWORD,
          user_metadata: user_metadata || {},
        };
        store.authUsers.set(id, user);
        return { data: { user }, error: null };
      },
      async deleteUser(id) {
        store.authUsers.delete(id);
        return { data: { user: null }, error: null };
      },
    },
  },
};
