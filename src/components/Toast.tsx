import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import type { ToastItem } from '../lib/types';

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

export function ToastCard({ toast, onDismiss }: ToastCardProps) {
  const Icon =
    toast.variant === 'success'
      ? CheckCircle2
      : toast.variant === 'error'
      ? AlertCircle
      : Info;

  const iconTone =
    toast.variant === 'success'
      ? 'text-brand'
      : toast.variant === 'error'
      ? 'text-accent'
      : 'text-ink-secondary';

  return (
    <div
      role={toast.variant === 'error' ? 'alert' : 'status'}
      className="flex w-full max-w-sm items-start gap-3 rounded-[6px] border border-line-strong bg-[#0E203D]/90 p-3.5 shadow-card backdrop-blur-md transition-all"
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconTone}`} strokeWidth={1.75} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{toast.message}</p>
        {toast.detail ? <p className="mt-0.5 text-xs text-muted">{toast.detail}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="-mr-2 -my-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-muted hover:bg-paper-subtle hover:text-ink"
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
