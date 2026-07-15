// ============================================================================
// Toast Context — Global Notification System
// ============================================================================

'use client';

import React, { createContext, useContext, useCallback, useState, useRef } from 'react';
import type { ToastMessage } from '@/types/api';
import { TOAST_DURATION_MS } from '@/lib/constants';

interface ToastContextValue {
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id' | 'duration'> & { duration?: number }) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const counterRef = useRef(0);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (input: Omit<ToastMessage, 'id' | 'duration'> & { duration?: number }) => {
      counterRef.current += 1;
      const id = `toast-${counterRef.current}-${Date.now()}`;
      const duration = input.duration ?? TOAST_DURATION_MS;

      const toast: ToastMessage = {
        id,
        type: input.type,
        title: input.title,
        message: input.message,
        duration,
      };

      setToasts((prev) => [...prev, toast]);

      // Auto-remove after duration
      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
