import React, { createContext, useCallback, useContext, useState } from 'react';
import type { ToastItem, ToastVariant } from '../lib/types';

interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (variant: ToastVariant, message: string, detail?: string) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (variant: ToastVariant, message: string, detail?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, variant, message, detail }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return {
    toasts: ctx.toasts,
    dismissToast: ctx.dismissToast,
    success: (message: string, detail?: string) => ctx.showToast('success', message, detail),
    error: (message: string, detail?: string) => ctx.showToast('error', message, detail),
    info: (message: string, detail?: string) => ctx.showToast('info', message, detail),
  };
}
