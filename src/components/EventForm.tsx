import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { EventFormPayload } from '../api/eventsApi';
import { ALL_DEPARTMENTS, EVENT_CATEGORIES_ONLY } from '../lib/formatters';
import type { Department, EventCategory, EventItem, EventStatus } from '../lib/types';

interface EventFormProps {
  initialEvent?: EventItem;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (payload: EventFormPayload) => Promise<void> | void;
  cancelTo?: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  venue?: string;
  startAt?: string;
  endAt?: string;
  deadlineAt?: string;
  capacity?: string;
  bannerImage?: string;
}

export function EventForm({
  initialEvent,
  submitLabel,
  submitting = false,
  onSubmit,
  cancelTo = '/admin/events',
}: EventFormProps) {
  const [title, setTitle] = useState(initialEvent?.title ?? '');
  const [description, setDescription] = useState(initialEvent?.description ?? '');
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category ?? 'workshop'
  );
  const [department, setDepartment] = useState<Department>(
    initialEvent?.department ?? 'All'
  );
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [startAt, setStartAt] = useState(initialEvent?.startAt ?? '2026-12-18T10:00');
  const [endAt, setEndAt] = useState(initialEvent?.endAt ?? '2026-12-18T13:00');
  const [deadlineAt, setDeadlineAt] = useState(
    initialEvent?.deadlineAt ?? '2026-12-17T23:59'
  );
  const [capacity, setCapacity] = useState(
    initialEvent ? String(initialEvent.capacity) : '60'
  );
  const [bannerImage, setBannerImage] = useState(initialEvent?.bannerImage ?? '');
  const [status, setStatus] = useState<EventStatus>(initialEvent?.status ?? 'published');
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!title.trim()) next.title = 'Enter an event title.';
    if (!description.trim()) next.description = 'Enter a short description for students.';
    if (!venue.trim()) next.venue = 'Enter a campus venue.';
    if (!startAt) next.startAt = 'Choose a start date and time.';
    if (!endAt) next.endAt = 'Choose an end date and time.';
    if (!deadlineAt) next.deadlineAt = 'Choose a registration deadline.';

    const startMs = startAt ? new Date(startAt).getTime() : NaN;
    const endMs = endAt ? new Date(endAt).getTime() : NaN;
    const deadlineMs = deadlineAt ? new Date(deadlineAt).getTime() : NaN;

    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs <= startMs) {
      next.endAt = 'End time must be after the start time.';
    }
    if (!Number.isNaN(startMs) && !Number.isNaN(deadlineMs) && deadlineMs > startMs) {
      next.deadlineAt = 'Registration deadline must be on or before the event start time.';
    }

    const capNum = Number(capacity);
    if (!capacity || Number.isNaN(capNum) || capNum <= 0 || !Number.isInteger(capNum)) {
      next.capacity = 'Capacity must be a whole number above 0.';
    }

    if (bannerImage.trim()) {
      try {
        const parsed = new URL(bannerImage.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          next.bannerImage = 'Banner URL must start with http:// or https://';
        }
      } catch {
        next.bannerImage = 'Enter a valid http/https URL or leave blank.';
      }
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      department,
      venue: venue.trim(),
      startAt,
      endAt,
      deadlineAt,
      capacity: Number(capacity),
      bannerImage: bannerImage.trim() || undefined,
      status,
    });
  };

  const inputClass =
    'mt-1.5 h-11 w-full rounded-[6px] border border-line bg-paper-card px-3 text-sm text-ink hover:border-line-strong focus:border-brand focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5" noValidate>
      <div>
        <label htmlFor="ev-title" className="block text-xs font-medium text-ink">
          Title
        </label>
        <input
          id="ev-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Intro to React Workshop"
          className={inputClass}
        />
        {errors.title ? <p className="mt-1 text-xs text-accent">{errors.title}</p> : null}
      </div>

      <div>
        <label htmlFor="ev-description" className="block text-xs font-medium text-ink">
          Description
        </label>
        <textarea
          id="ev-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Prerequisites, agenda, and what students should bring..."
          className="mt-1.5 w-full rounded-[6px] border border-line bg-paper-card p-3 text-sm leading-relaxed text-ink hover:border-line-strong focus:border-brand focus:outline-none"
        />
        {errors.description ? (
          <p className="mt-1 text-xs text-accent">{errors.description}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="ev-category" className="block text-xs font-medium text-ink">
            Category
          </label>
          <select
            id="ev-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
            className={inputClass}
          >
            {EVENT_CATEGORIES_ONLY.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ev-dept" className="block text-xs font-medium text-ink">
            Department
          </label>
          <select
            id="ev-dept"
            value={department}
            onChange={(e) => setDepartment(e.target.value as Department)}
            className={inputClass}
          >
            {ALL_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All departments' : dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ev-status" className="block text-xs font-medium text-ink">
            Status
          </label>
          <select
            id="ev-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as EventStatus)}
            className={inputClass}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-venue" className="block text-xs font-medium text-ink">
            Venue
          </label>
          <input
            id="ev-venue"
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="e.g. Seminar Hall 2"
            className={inputClass}
          />
          {errors.venue ? <p className="mt-1 text-xs text-accent">{errors.venue}</p> : null}
        </div>

        <div>
          <label htmlFor="ev-capacity" className="block text-xs font-medium text-ink">
            Capacity
          </label>
          <input
            id="ev-capacity"
            type="number"
            min={1}
            step={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.capacity ? (
            <p className="mt-1 text-xs text-accent">{errors.capacity}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="ev-start" className="block text-xs font-medium text-ink">
            Start (IST)
          </label>
          <input
            id="ev-start"
            type="datetime-local"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.startAt ? (
            <p className="mt-1 text-xs text-accent">{errors.startAt}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="ev-end" className="block text-xs font-medium text-ink">
            End (IST)
          </label>
          <input
            id="ev-end"
            type="datetime-local"
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.endAt ? <p className="mt-1 text-xs text-accent">{errors.endAt}</p> : null}
        </div>

        <div>
          <label htmlFor="ev-deadline" className="block text-xs font-medium text-ink">
            Registration deadline
          </label>
          <input
            id="ev-deadline"
            type="datetime-local"
            value={deadlineAt}
            onChange={(e) => setDeadlineAt(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.deadlineAt ? (
            <p className="mt-1 text-xs text-accent">{errors.deadlineAt}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="ev-banner" className="block text-xs font-medium text-ink">
          Banner URL <span className="text-muted">(optional)</span>
        </label>
        <input
          id="ev-banner"
          type="url"
          value={bannerImage}
          onChange={(e) => setBannerImage(e.target.value)}
          placeholder="https://..."
          className={inputClass}
        />
        {errors.bannerImage ? (
          <p className="mt-1 text-xs text-accent">{errors.bannerImage}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center rounded-[6px] bg-accent-fill px-5 text-sm font-medium text-[#FAF8F4] hover:bg-accent-fill-hover disabled:opacity-55 whitespace-nowrap shrink-0"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
        <Link
          to={cancelTo}
          className="inline-flex h-11 items-center justify-center rounded-[6px] border border-line-strong bg-paper-card px-4 text-sm font-medium text-ink hover:bg-paper-subtle whitespace-nowrap shrink-0"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
