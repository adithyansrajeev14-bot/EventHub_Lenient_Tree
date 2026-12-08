import {
  formatDeadlineLabel,
  formatLocalDateTimeToISTLabel,
} from '../lib/formatters';
import type {
  AcademicYear,
  Department,
  Enrollment,
  EnrollmentStatus,
  EventCategory,
  EventItem,
  EventStatus,
  PaginationMeta,
  Student,
  UserProfile,
} from '../lib/types';
import { apiClient } from './client.js';

const YEAR_INT_TO_LABEL: Record<number, AcademicYear> = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year',
  4: '4th Year',
};

const YEAR_INT_TO_SEM: Record<number, string> = {
  1: 'S1',
  2: 'S3',
  3: 'S5',
  4: 'S7',
};

const YEAR_LABEL_TO_INT: Record<AcademicYear, number> = {
  '1st Year': 1,
  '2nd Year': 2,
  '3rd Year': 3,
  '4th Year': 4,
};

function toLocalDateTimeInput(isoString?: string | null): string {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  // Format in IST (+05:30) for datetime-local inputs
  const istOffsetMs = 330 * 60 * 1000;
  const istDate = new Date(d.getTime() + istOffsetMs);
  return istDate.toISOString().slice(0, 16);
}

function formatEnrolledAtLabel(isoString?: string | null): string {
  if (!isoString) return 'Recently';
  return formatDeadlineLabel(isoString);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapApiProfileToUser(raw: any): UserProfile {
  const yearNum = typeof raw.year === 'number' ? raw.year : undefined;
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    role: raw.role,
    department: raw.department || 'CSE',
    registerNumber: raw.register_number || undefined,
    phone: raw.phone || undefined,
    yearNumber: yearNum,
    year: yearNum ? YEAR_INT_TO_LABEL[yearNum] : undefined,
    isActive: raw.is_active !== false,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapApiStudent(raw: any): Student {
  const yearNum = typeof raw.year === 'number' ? raw.year : 1;
  return {
    id: raw.id,
    registerNumber: raw.register_number || '—',
    name: raw.name,
    email: raw.email,
    department: raw.department || 'CSE',
    yearNumber: yearNum,
    year: YEAR_INT_TO_LABEL[yearNum] ?? '1st Year',
    semester: YEAR_INT_TO_SEM[yearNum] ?? 'S1',
    phone: raw.phone || '—',
    active: raw.is_active !== false,
    enrolledEventIds: [],
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapApiEvent(raw: any): EventItem {
  const startLocal = toLocalDateTimeInput(raw.start_at);
  const endLocal = toLocalDateTimeInput(raw.end_at);
  const deadlineLocal = toLocalDateTimeInput(raw.registration_deadline);
  const ist = formatLocalDateTimeToISTLabel(raw.start_at);
  const deadlineText = formatDeadlineLabel(raw.registration_deadline);

  const nowMs = Date.now();
  const startMs = new Date(raw.start_at).getTime();
  const deadlineMs = new Date(raw.registration_deadline).getTime();
  const weekAheadMs = nowMs + 7 * 24 * 60 * 60 * 1000;

  const isPast = !Number.isNaN(startMs) && startMs < nowMs;
  const deadlinePassed = !Number.isNaN(deadlineMs) && deadlineMs < nowMs;
  const dateBucket: EventItem['dateBucket'] = isPast
    ? 'past'
    : startMs <= weekAheadMs
    ? 'this-week'
    : 'later';

  const desc = raw.description || '';
  const myEnr = raw.my_enrollment
    ? {
        id: raw.my_enrollment.id,
        eventId: raw.my_enrollment.event_id,
        studentId: '',
        status: raw.my_enrollment.status as EnrollmentStatus,
        enrolledAtLabel: formatEnrolledAtLabel(raw.my_enrollment.enrolled_at),
        enrolledAt: raw.my_enrollment.enrolled_at,
      }
    : null;

  return {
    id: raw.id,
    title: raw.title,
    category: raw.category as EventCategory,
    department: (raw.department || 'All') as Department,
    venue: raw.venue,
    startAt: startLocal || raw.start_at,
    endAt: endLocal || raw.end_at,
    deadlineAt: deadlineLocal || raw.registration_deadline,
    dateLabel: ist.dateLabel,
    dayNumber: ist.dayNumber,
    monthLabel: ist.monthLabel,
    dateBucket,
    isPast,
    deadlinePassed,
    registrationCloses: deadlineText,
    capacity: Number(raw.capacity) || 0,
    enrolledCount: Number(raw.seats_taken ?? raw.enrolledCount ?? 0),
    waitlistedCount: 0,
    status: raw.status as EventStatus,
    organizerName: 'Campus Coordinator',
    organizerRole:
      raw.department && raw.department !== 'All'
        ? `Department of ${raw.department}`
        : 'Student Affairs',
    summary: desc.length > 120 ? `${desc.slice(0, 117)}...` : desc,
    description: desc,
    bannerImage: raw.banner_url || undefined,
    myEnrollment: myEnr,
  };
}

export async function fetchEvents(params?: {
  search?: string;
  category?: string;
  date?: string;
  status?: string;
  department?: string;
  page?: number;
  limit?: number;
}): Promise<{ events: EventItem[]; meta: PaginationMeta }> {
  const response = await apiClient.get('/events', { params });
  const payload = response.data;
  const events = (payload.data || []).map(mapApiEvent);
  const meta: PaginationMeta = payload.meta || {
    total: events.length,
    page: 1,
    limit: events.length || 12,
    totalPages: 1,
  };
  return { events, meta };
}

export async function fetchEventById(id: string): Promise<EventItem | null> {
  const response = await apiClient.get(`/events/${id}`);
  const data = response.data?.data;
  return data ? mapApiEvent(data) : null;
}

export async function fetchMyEnrollments(): Promise<Enrollment[]> {
  const response = await apiClient.get('/enrollments/my');
  const rows = response.data?.data || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rows.map((row: any) => ({
    id: row.id,
    eventId: row.event_id,
    studentId: row.student_id,
    status: row.status as EnrollmentStatus,
    enrolledAtLabel: formatEnrolledAtLabel(row.enrolled_at),
    enrolledAt: row.enrolled_at,
    event: row.event ? mapApiEvent(row.event) : undefined,
  }));
}

export async function enrollInEvent(
  eventId: string
): Promise<{ enrollment: Enrollment; seatsTaken: number }> {
  const response = await apiClient.post('/enrollments', { event_id: eventId });
  const data = response.data?.data;
  return {
    enrollment: {
      id: data.enrollment.id,
      eventId: data.enrollment.event_id,
      studentId: data.enrollment.student_id,
      status: data.enrollment.status as EnrollmentStatus,
      enrolledAtLabel: formatEnrolledAtLabel(data.enrollment.enrolled_at),
      enrolledAt: data.enrollment.enrolled_at,
    },
    seatsTaken: Number(data.seats_taken ?? 0),
  };
}

export async function cancelEnrollment(enrollmentId: string): Promise<Enrollment> {
  const response = await apiClient.patch(`/enrollments/${enrollmentId}/cancel`);
  const data = response.data?.data;
  return {
    id: data.id,
    eventId: data.event_id,
    studentId: data.student_id,
    status: data.status as EnrollmentStatus,
    enrolledAtLabel: formatEnrolledAtLabel(data.enrolled_at),
    enrolledAt: data.enrolled_at,
  };
}

export interface EventParticipantRow {
  enrollment: Enrollment;
  student: Student;
}

export async function fetchParticipantsForEvent(
  eventId: string
): Promise<{ event: EventItem; participants: EventParticipantRow[] }> {
  const response = await apiClient.get(`/events/${eventId}/participants`);
  const payload = response.data?.data;
  const event = mapApiEvent(payload.event);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const participants: EventParticipantRow[] = (payload.participants || []).map((row: any) => ({
    enrollment: {
      id: row.id,
      eventId: row.event_id,
      studentId: row.student_id,
      status: row.status as EnrollmentStatus,
      enrolledAtLabel: formatEnrolledAtLabel(row.enrolled_at),
      enrolledAt: row.enrolled_at,
    },
    student: mapApiStudent(row.student),
  }));
  return { event, participants };
}

export async function toggleParticipantAttendance(
  enrollmentId: string,
  status?: 'registered' | 'attended'
): Promise<Enrollment> {
  const response = await apiClient.patch(`/enrollments/${enrollmentId}/attendance`, {
    status,
  });
  const data = response.data?.data;
  return {
    id: data.id,
    eventId: data.event_id,
    studentId: data.student_id,
    status: data.status as EnrollmentStatus,
    enrolledAtLabel: formatEnrolledAtLabel(data.enrolled_at),
    enrolledAt: data.enrolled_at,
  };
}

export interface EventFormPayload {
  title: string;
  description: string;
  category: EventCategory;
  department: Department;
  venue: string;
  startAt: string;
  endAt: string;
  deadlineAt: string;
  capacity: number;
  bannerImage?: string;
  status?: EventStatus;
}

function toIstOffsetIso(localDateTime: string): string {
  if (!localDateTime) return localDateTime;
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(localDateTime)) return localDateTime;
  return `${localDateTime.length === 16 ? `${localDateTime}:00` : localDateTime}+05:30`;
}

export async function createEvent(payload: EventFormPayload): Promise<EventItem> {
  const response = await apiClient.post('/events', {
    title: payload.title,
    description: payload.description,
    category: payload.category,
    department: payload.department,
    venue: payload.venue,
    start_at: toIstOffsetIso(payload.startAt),
    end_at: toIstOffsetIso(payload.endAt),
    registration_deadline: toIstOffsetIso(payload.deadlineAt),
    capacity: payload.capacity,
    banner_url: payload.bannerImage || null,
    status: payload.status || 'published',
  });
  return mapApiEvent(response.data.data);
}

export async function updateEvent(
  eventId: string,
  payload: EventFormPayload
): Promise<EventItem> {
  const response = await apiClient.put(`/events/${eventId}`, {
    title: payload.title,
    description: payload.description,
    category: payload.category,
    department: payload.department,
    venue: payload.venue,
    start_at: toIstOffsetIso(payload.startAt),
    end_at: toIstOffsetIso(payload.endAt),
    registration_deadline: toIstOffsetIso(payload.deadlineAt),
    capacity: payload.capacity,
    banner_url: payload.bannerImage || null,
    status: payload.status || 'published',
  });
  return mapApiEvent(response.data.data);
}

export async function updateEventStatus(
  eventId: string,
  status: EventStatus
): Promise<EventItem> {
  const response = await apiClient.patch(`/events/${eventId}/status`, { status });
  return mapApiEvent(response.data.data);
}

export async function deleteEvent(eventId: string): Promise<void> {
  await apiClient.delete(`/events/${eventId}`);
}

export async function fetchStudents(params?: {
  search?: string;
  department?: string;
  year?: string;
  page?: number;
  limit?: number;
}): Promise<{ students: Student[]; meta: PaginationMeta }> {
  const response = await apiClient.get('/students', { params });
  const payload = response.data;
  const students = (payload.data || []).map(mapApiStudent);
  const meta: PaginationMeta = payload.meta || {
    total: students.length,
    page: 1,
    limit: students.length || 10,
    totalPages: 1,
  };
  return { students, meta };
}

export async function fetchStudentById(
  id: string
): Promise<{ student: Student; enrollments: Enrollment[] }> {
  const response = await apiClient.get(`/students/${id}`);
  const payload = response.data?.data;
  const student = mapApiStudent(payload.student);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const enrollments: Enrollment[] = (payload.enrollments || []).map((row: any) => ({
    id: row.id,
    eventId: row.event_id,
    studentId: id,
    status: row.status as EnrollmentStatus,
    enrolledAtLabel: formatEnrolledAtLabel(row.enrolled_at),
    enrolledAt: row.enrolled_at,
    event: row.event ? mapApiEvent(row.event) : undefined,
  }));
  return { student, enrollments };
}

export interface StudentFormPayload {
  registerNumber?: string;
  name: string;
  email?: string;
  phone?: string;
  department: Exclude<Department, 'All'>;
  year: AcademicYear;
}

export async function createStudent(payload: StudentFormPayload): Promise<Student> {
  const response = await apiClient.post('/students', {
    register_number: payload.registerNumber,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    department: payload.department,
    year: YEAR_LABEL_TO_INT[payload.year],
  });
  return mapApiStudent(response.data.data);
}

export async function updateStudent(
  studentId: string,
  payload: StudentFormPayload
): Promise<Student> {
  const response = await apiClient.put(`/students/${studentId}`, {
    register_no: payload.registerNumber,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    department: payload.department,
    year: YEAR_LABEL_TO_INT[payload.year],
  });
  return mapApiStudent(response.data.data);
}

export async function deactivateStudent(studentId: string): Promise<Student> {
  const response = await apiClient.delete(`/students/${studentId}`);
  return mapApiStudent(response.data.data);
}

export async function hardDeleteStudent(studentId: string): Promise<void> {
  await apiClient.delete(`/students/${studentId}?hard=true`);
}

export interface AdminStatsResponse {
  totalStudents: number;
  totalEvents: number;
  upcomingEvents: number;
  enrollmentsThisWeek: number;
  nextUpcoming: EventItem[];
}

export async function fetchAdminStats(): Promise<AdminStatsResponse> {
  const response = await apiClient.get('/admin/stats');
  const d = response.data?.data;
  return {
    totalStudents: Number(d.total_students ?? 0),
    totalEvents: Number(d.total_events ?? 0),
    upcomingEvents: Number(d.upcoming_events ?? 0),
    enrollmentsThisWeek: Number(d.enrollments_this_week ?? 0),
    nextUpcoming: (d.next_upcoming || []).map(mapApiEvent),
  };
}
