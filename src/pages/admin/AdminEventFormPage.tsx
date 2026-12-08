import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createEvent,
  fetchEventById,
  updateEvent,
  type EventFormPayload,
} from '../../api/eventsApi';
import { EmptyState } from '../../components/EmptyState';
import { EventForm } from '../../components/EventForm';
import { Loader } from '../../components/Loader';
import { useToast } from '../../context/ToastContext';
import type { EventItem } from '../../lib/types';

export function AdminEventFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadExisting = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const found = await fetchEventById(id);
      if (!found) {
        setError('This event could not be found.');
      } else {
        setEvent(found);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load event.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (isEdit) {
      loadExisting();
    }
  }, [isEdit, loadExisting]);

  const handleSubmit = async (payload: EventFormPayload) => {
    setSubmitting(true);
    try {
      if (isEdit && id) {
        const updated = await updateEvent(id, payload);
        toast.success(`Saved changes to "${updated.title}"`);
      } else {
        const created = await createEvent(payload);
        toast.success(`Created "${created.title}"`);
      }
      navigate('/admin/events');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save event. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        to="/admin/events"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        Back to events
      </Link>

      <header className="mt-4 border-b border-line pb-5">
        <p className="text-xs font-medium text-muted">Admin Desk · Events</p>
        <h1 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
          {isEdit ? 'Edit event' : 'New event'}
        </h1>
      </header>

      <section className="mt-6">
        {loading ? (
          <Loader variant="detail" />
        ) : error ? (
          <EmptyState
            title="Could not open event"
            description={error}
            actionLabel="Back to events"
            onAction={() => navigate('/admin/events')}
          />
        ) : (
          <EventForm
            key={event?.id ?? 'new'}
            initialEvent={event ?? undefined}
            submitLabel={isEdit ? 'Save changes' : 'Create event'}
            submitting={submitting}
            onSubmit={handleSubmit}
          />
        )}
      </section>
    </div>
  );
}
