export type EventCategory =
  | 'workshop'
  | 'hackathon'
  | 'seminar'
  | 'cultural'
  | 'sports'
  | 'other';

export type Department = 'CSE' | 'ECE' | 'EEE' | 'ME' | 'CE' | 'All';

export type AcademicYear = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

export type EventStatus = 'published' | 'draft' | 'cancelled' | 'completed';

export type EnrollmentStatus =
  | 'registered'
  | 'waitlisted'
  | 'cancelled'
  | 'attended';

export type UserRole = 'student' | 'admin';

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  department: Department;
  venue: string;
  startAt: string;
  endAt: string;
  deadlineAt: string;
  dateLabel: string;
  dayNumber: string;
  monthLabel: string;
  dateBucket: 'this-week' | 'later' | 'past';
  isPast: boolean;
  deadlinePassed: boolean;
  registrationCloses: string;
  capacity: number;
  enrolledCount: number;
  waitlistedCount: number;
  status: EventStatus;
  organizerName: string;
  organizerRole: string;
  summary: string;
  description: string;
  bannerImage?: string;
  myEnrollment?: Enrollment | null;
}

export interface Student {
  id: string;
  registerNumber: string;
  name: string;
  email: string;
  department: Exclude<Department, 'All'>;
  semester: string;
  year: AcademicYear;
  yearNumber: number;
  phone: string;
  active: boolean;
  enrolledEventIds: string[];
}

export interface Enrollment {
  id: string;
  eventId: string;
  studentId: string;
  status: EnrollmentStatus;
  enrolledAtLabel: string;
  enrolledAt?: string;
  event?: EventItem;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: Exclude<Department, 'All'>;
  registerNumber?: string;
  phone?: string;
  year?: AcademicYear;
  yearNumber?: number;
  isActive?: boolean;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
  detail?: string;
}
