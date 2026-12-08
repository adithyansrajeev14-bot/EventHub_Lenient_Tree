import type { AcademicYear, Department, EventCategory, EventItem } from './types';

const CATEGORY_LABELS: Record<EventCategory, string> = {
  workshop: 'Workshop',
  hackathon: 'Hackathon',
  seminar: 'Seminar',
  cultural: 'Cultural',
  sports: 'Sports',
  other: 'Other',
};

export function formatCategory(category: EventCategory): string {
  return CATEGORY_LABELS[category] ?? 'Other';
}

export function getSeatsRemaining(event: EventItem): number {
  return Math.max(0, event.capacity - event.enrolledCount);
}

export function formatSeatsLeftText(event: EventItem): string {
  if (event.status === 'cancelled') {
    return 'Cancelled';
  }
  if (event.status === 'draft') {
    return 'Draft';
  }
  if (event.status === 'completed') {
    return 'Completed';
  }
  const remaining = getSeatsRemaining(event);
  if (remaining === 0) {
    return 'Full';
  }
  if (remaining === 1) {
    return '1 seat left';
  }
  return `${remaining} seats left`;
}

export function isLowSeats(event: EventItem): boolean {
  const remaining = getSeatsRemaining(event);
  return event.status === 'published' && remaining > 0 && remaining < 10;
}

export function getEnrollDisabledReason(event: EventItem): string | null {
  if (event.status === 'draft') {
    return 'This event is not published yet.';
  }
  if (event.status === 'cancelled') {
    return 'This event has been cancelled.';
  }
  if (event.status === 'completed' || event.isPast) {
    return 'This event has already taken place.';
  }
  if (event.deadlinePassed) {
    return `Registration closed on ${event.registrationCloses}.`;
  }
  if (getSeatsRemaining(event) === 0) {
    return 'This event is full. Try another one.';
  }
  return null;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const IST_OFFSET_MS = 330 * 60 * 1000;

function toIstParts(dateInput: string) {
  const normalized =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(dateInput)
      ? `${dateInput}+05:30`
      : dateInput;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return null;
  const ist = new Date(parsed.getTime() + IST_OFFSET_MS);
  return {
    dayName: WEEKDAYS[ist.getUTCDay()],
    day: ist.getUTCDate(),
    month: MONTHS[ist.getUTCMonth()],
    hours24: ist.getUTCHours(),
    minutes: String(ist.getUTCMinutes()).padStart(2, '0'),
  };
}

export function formatLocalDateTimeToISTLabel(localDateTime: string): {
  dateLabel: string;
  dayNumber: string;
  monthLabel: string;
} {
  const parts = toIstParts(localDateTime);
  if (!parts) {
    return { dateLabel: localDateTime, dayNumber: '--', monthLabel: '---' };
  }
  const ampm = parts.hours24 >= 12 ? 'pm' : 'am';
  const hours = parts.hours24 % 12 || 12;

  return {
    dateLabel: `${parts.dayName}, ${parts.day} ${parts.month} - ${hours}:${parts.minutes} ${ampm}`,
    dayNumber: String(parts.day).padStart(2, '0'),
    monthLabel: parts.month,
  };
}

export function formatDeadlineLabel(localDateTime: string): string {
  const parts = toIstParts(localDateTime);
  if (!parts) return localDateTime;
  const ampm = parts.hours24 >= 12 ? 'pm' : 'am';
  const hours = parts.hours24 % 12 || 12;
  return `${parts.day} ${parts.month}, ${hours}:${parts.minutes} ${ampm}`;
}

export const ALL_DEPARTMENTS: Department[] = ['All', 'CSE', 'ECE', 'EEE', 'ME', 'CE'];

export const STUDENT_DEPARTMENTS: Array<Exclude<Department, 'All'>> = [
  'CSE',
  'ECE',
  'EEE',
  'ME',
  'CE',
];

export const ACADEMIC_YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
];

export const ALL_CATEGORIES: Array<{ value: EventCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All categories' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'sports', label: 'Sports' },
  { value: 'other', label: 'Other' },
];

export const EVENT_CATEGORIES_ONLY: Array<{ value: EventCategory; label: string }> = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'sports', label: 'Sports' },
  { value: 'other', label: 'Other' },
];

export const DATE_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All dates' },
  { value: 'this-week', label: 'This week' },
  { value: 'later', label: 'Later this month' },
  { value: 'past', label: 'Past events' },
];
