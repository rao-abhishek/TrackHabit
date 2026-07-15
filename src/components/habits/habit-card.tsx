// ============================================================================
// HabitCard — Single Habit Display with Toggle
// ============================================================================

'use client';

import React, { useCallback } from 'react';
import { HabitCheckbox } from './habit-checkbox';
import { useHabits } from '@/context/habit-context';
import type { Habit } from '@/types/domain';
import { getLocalToday } from '@/lib/utils/date';
import { calculateHabitStreak } from '@/lib/utils/streaks';

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
}

export function HabitCard({ habit, onEdit }: HabitCardProps) {
  const { todayLogs, allLogs, locks, toggleHabitCompletion } = useHabits();

  const today = getLocalToday();
  const isCompleted = todayLogs.some(
    (l) => l.habitId === habit.id && l.completedDate === today
  );
  const isLocked = locks[`toggle-${habit.id}`] === true;
  const habitStreak = calculateHabitStreak(allLogs, habit.id, habit.frequency);

  const handleToggle = useCallback(() => {
    toggleHabitCompletion(habit.id, habit.pointValue);
  }, [habit.id, habit.pointValue, toggleHabitCompletion]);

  return (
    <div
      className={`
        group flex items-center gap-4 p-4 rounded-xl
        border transition-all duration-300 ease-out
        ${isCompleted
          ? 'bg-surface-100/60 border-surface-300/30'
          : 'bg-surface-100/80 border-surface-300/50 hover:border-surface-400 hover:bg-surface-100'
        }
      `}
    >
      <HabitCheckbox
        habitId={habit.id}
        isCompleted={isCompleted}
        isLocked={isLocked}
        color={habit.color}
        onToggle={handleToggle}
      />

      {/* Habit Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-lg">{habit.icon}</span>
          <h3
            className={`
              font-medium text-sm transition-all duration-300
              ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-100'}
            `}
          >
            {habit.name}
          </h3>
        </div>

        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-gray-500 capitalize">{habit.frequency}</span>
          <span className="text-xs text-gray-600">•</span>
          <span className="text-xs text-gray-500">+{habit.pointValue} pts</span>
          {habitStreak > 0 && (
            <>
              <span className="text-xs text-gray-600">•</span>
              <span className="text-xs text-accent-amber flex items-center gap-0.5">
                🔥 {habitStreak}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={() => onEdit(habit)}
          className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-surface-300/50 transition-colors"
          aria-label={`Edit ${habit.name}`}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M10 2L12 4L5 11L2 12L3 9L10 2Z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Completed indicator bar */}
      {isCompleted && (
        <div
          className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl"
          style={{ backgroundColor: habit.color }}
        />
      )}
    </div>
  );
}
