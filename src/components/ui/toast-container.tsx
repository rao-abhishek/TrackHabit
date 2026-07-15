// ============================================================================
// Toast Container — Renders Active Toast Notifications
// ============================================================================

'use client';

import React from 'react';
import { useToast } from '@/context/toast-context';

const typeStyles: Record<string, { bg: string; border: string; icon: string }> = {
  success: { bg: 'bg-brand-500/10', border: 'border-brand-500/30', icon: '✓' },
  error: { bg: 'bg-accent-rose/10', border: 'border-accent-rose/30', icon: '✕' },
  warning: { bg: 'bg-accent-amber/10', border: 'border-accent-amber/30', icon: '⚠' },
  info: { bg: 'bg-accent-cyan/10', border: 'border-accent-cyan/30', icon: 'ℹ' },
};

const typeTextColors: Record<string, string> = {
  success: 'text-brand-400',
  error: 'text-accent-rose',
  warning: 'text-accent-amber',
  info: 'text-accent-cyan',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const style = typeStyles[toast.type] ?? typeStyles['info']!;
        const textColor = typeTextColors[toast.type] ?? 'text-accent-cyan';

        return (
          <div
            key={toast.id}
            className={`
              pointer-events-auto
              ${style.bg} ${style.border} border
              rounded-xl p-4 shadow-lg
              animate-slide-up
              backdrop-blur-sm
            `}
          >
            <div className="flex items-start gap-3">
              <span className={`${textColor} text-lg flex-shrink-0 mt-0.5`}>
                {style.icon}
              </span>
              <div className="flex-1 min-w-0">
                <p className={`font-medium text-sm ${textColor}`}>{toast.title}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="flex-shrink-0 text-gray-500 hover:text-gray-300 transition-colors p-0.5"
                aria-label="Dismiss notification"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M3 3L11 11M3 11L11 3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
