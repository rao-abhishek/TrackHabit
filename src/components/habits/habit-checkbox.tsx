// ============================================================================
// HabitCheckbox — Completion Toggle with Locking
// ============================================================================
// Implements entry-level locking: while a network request is in flight,
// the checkbox is disabled and rejects duplicate click events.

'use client';

import React, { useCallback } from 'react';

interface HabitCheckboxProps {
  habitId: string;
  isCompleted: boolean;
  isLocked: boolean;
  color: string;
  onToggle: () => void;
}

export function HabitCheckbox({
  habitId,
  isCompleted,
  isLocked,
  color,
  onToggle,
}: HabitCheckboxProps) {
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();

      // Race condition guard: reject if locked
      if (isLocked) return;

      onToggle();
    },
    [isLocked, onToggle]
  );

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isCompleted}
      aria-label={`Toggle habit completion`}
      disabled={isLocked}
      onClick={handleClick}
      className={`
        relative w-7 h-7 rounded-lg border-2 flex-shrink-0
        transition-all duration-200 ease-out
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-100
        ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${isCompleted
          ? 'border-transparent'
          : 'border-surface-400 hover:border-surface-500'
        }
      `}
      style={{
        backgroundColor: isCompleted ? color : 'transparent',
        boxShadow: isCompleted ? `0 0 12px ${color}40` : 'none',
      }}
    >
      {/* Check mark */}
      {isCompleted && (
        <svg
          className="absolute inset-0 w-full h-full p-1 text-white animate-check-pop"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M3 8.5L6.5 12L13 4"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Loading spinner when locked */}
      {isLocked && !isCompleted && (
        <svg
          className="absolute inset-0 w-full h-full p-1.5 animate-spin text-gray-400"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
    </button>
  );
}
