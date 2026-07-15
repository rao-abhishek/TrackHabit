// ============================================================================
// HabitList — Today's Habit Checklist
// ============================================================================

'use client';

import React, { useState, useCallback } from 'react';
import { HabitCard } from './habit-card';
import { HabitFormModal } from './habit-form-modal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useHabits } from '@/context/habit-context';
import type { Habit } from '@/types/domain';
import { getLocalToday, formatDisplayDate } from '@/lib/utils/date';

export function HabitList() {
  const { habits, loading } = useHabits();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const handleEdit = useCallback((habit: Habit) => {
    setEditingHabit(habit);
    setIsFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingHabit(null);
  }, []);

  const handleNewHabit = useCallback(() => {
    setEditingHabit(null);
    setIsFormOpen(true);
  }, []);

  const today = getLocalToday();
  const displayDate = formatDisplayDate(today);

  if (loading) {
    return (
      <Card>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-surface-200 animate-shimmer bg-gradient-to-r from-surface-200 via-surface-300 to-surface-200 bg-[length:200%_100%]" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card padding="none">
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-white">
              Today&apos;s Habits
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">{displayDate}</p>
          </div>
          <Button size="sm" onClick={handleNewHabit} icon={<span className="text-base">+</span>}>
            New Habit
          </Button>
        </div>

        {/* Habit Cards */}
        <div className="px-5 pb-5 space-y-2">
          {habits.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-4xl block mb-3">🎯</span>
              <p className="text-gray-400 text-sm">No habits yet</p>
              <p className="text-gray-500 text-xs mt-1">
                Create your first habit to start building streaks!
              </p>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleNewHabit}
                className="mt-4"
              >
                Create First Habit
              </Button>
            </div>
          ) : (
            habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onEdit={handleEdit}
              />
            ))
          )}
        </div>
      </Card>

      {/* Modal */}
      <HabitFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        editHabit={editingHabit}
      />
    </>
  );
}
