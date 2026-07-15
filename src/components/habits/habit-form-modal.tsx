// ============================================================================
// HabitFormModal — Create/Edit Habit Dialog
// ============================================================================

'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { useHabits } from '@/context/habit-context';
import type { Habit, CreateHabitInput } from '@/types/domain';
import { HabitFrequency } from '@/types/domain';
import { HABIT_COLORS, HABIT_ICONS, DEFAULT_POINT_VALUE, MAX_HABITS } from '@/lib/constants';
import { useToast } from '@/context/toast-context';

interface HabitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editHabit?: Habit | null;
}

export function HabitFormModal({ isOpen, onClose, editHabit }: HabitFormModalProps) {
  const { createHabit, updateHabit, deleteHabit, habits } = useHabits();
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>(HabitFrequency.Daily);
  const [pointValue, setPointValue] = useState(DEFAULT_POINT_VALUE);
  const [color, setColor] = useState(HABIT_COLORS[0] ?? '#22c55e');
  const [icon, setIcon] = useState(HABIT_ICONS[0] ?? '🎯');

  // Reset form when modal opens/closes or editHabit changes
  useEffect(() => {
    if (isOpen && editHabit) {
      setName(editHabit.name);
      setFrequency(editHabit.frequency);
      setPointValue(editHabit.pointValue);
      setColor(editHabit.color);
      setIcon(editHabit.icon);
    } else if (isOpen) {
      setName('');
      setFrequency(HabitFrequency.Daily);
      setPointValue(DEFAULT_POINT_VALUE);
      setColor(HABIT_COLORS[0] ?? '#22c55e');
      setIcon(HABIT_ICONS[0] ?? '🎯');
    }
  }, [isOpen, editHabit]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      addToast({ type: 'warning', title: 'Missing Name', message: 'Please enter a habit name.' });
      return;
    }

    if (trimmedName.length > 100) {
      addToast({ type: 'warning', title: 'Name Too Long', message: 'Habit name must be 100 characters or less.' });
      return;
    }

    // Check max habits limit (only for new habits)
    if (!editHabit && habits.length >= MAX_HABITS) {
      addToast({
        type: 'warning',
        title: 'Limit Reached',
        message: `You can track up to ${MAX_HABITS} active habits. Archive some to make room.`,
      });
      return;
    }

    setSaving(true);

    try {
      if (editHabit) {
        await updateHabit(editHabit.id, {
          name: trimmedName,
          frequency,
          pointValue,
          color,
          icon,
        });
      } else {
        const input: CreateHabitInput = {
          name: trimmedName,
          frequency,
          pointValue,
          color,
          icon,
        };
        await createHabit(input);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }, [name, frequency, pointValue, color, icon, editHabit, habits.length, createHabit, updateHabit, addToast, onClose]);

  const handleDelete = useCallback(async () => {
    if (!editHabit) return;
    setSaving(true);
    try {
      await deleteHabit(editHabit.id);
      onClose();
    } finally {
      setSaving(false);
    }
  }, [editHabit, deleteHabit, onClose]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editHabit ? 'Edit Habit' : 'Create New Habit'}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label htmlFor="habit-name" className="block text-sm font-medium text-gray-300 mb-1.5">
            Habit Name
          </label>
          <input
            id="habit-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Morning Run"
            maxLength={100}
            autoFocus
            className="
              w-full px-4 py-2.5 rounded-xl
              bg-surface-200 border border-surface-400/50
              text-white placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
              transition-all duration-200 text-sm
            "
          />
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Frequency
          </label>
          <div className="flex gap-2">
            {([HabitFrequency.Daily, HabitFrequency.Weekly] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className={`
                  flex-1 py-2 px-4 rounded-xl text-sm font-medium
                  border transition-all duration-200
                  ${frequency === f
                    ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                    : 'bg-surface-200 border-surface-400/50 text-gray-400 hover:border-surface-500'
                  }
                `}
              >
                {f === HabitFrequency.Daily ? '📅 Daily' : '📆 Weekly'}
              </button>
            ))}
          </div>
        </div>

        {/* Point Value */}
        <div>
          <label htmlFor="habit-points" className="block text-sm font-medium text-gray-300 mb-1.5">
            Points per Completion
          </label>
          <div className="flex items-center gap-3">
            <input
              id="habit-points"
              type="range"
              min={5}
              max={50}
              step={5}
              value={pointValue}
              onChange={(e) => setPointValue(parseInt(e.target.value, 10))}
              className="flex-1 accent-brand-500"
            />
            <span className="text-sm font-mono text-brand-400 w-12 text-right">
              +{pointValue}
            </span>
          </div>
        </div>

        {/* Icon Picker */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Icon</label>
          <div className="flex flex-wrap gap-1.5">
            {HABIT_ICONS.map((ic) => (
              <button
                key={ic}
                type="button"
                onClick={() => setIcon(ic)}
                className={`
                  w-9 h-9 rounded-lg flex items-center justify-center text-lg
                  transition-all duration-200
                  ${icon === ic
                    ? 'bg-brand-500/20 ring-2 ring-brand-500/50 scale-110'
                    : 'bg-surface-200 hover:bg-surface-300'
                  }
                `}
              >
                {ic}
              </button>
            ))}
          </div>
        </div>

        {/* Color Picker */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Color</label>
          <div className="flex flex-wrap gap-2">
            {HABIT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`
                  w-7 h-7 rounded-full transition-all duration-200
                  ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-surface-100 scale-110' : 'hover:scale-110'}
                `}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" loading={saving} className="flex-1">
            {editHabit ? 'Save Changes' : 'Create Habit'}
          </Button>

          {editHabit && (
            <Button
              type="button"
              variant="danger"
              onClick={handleDelete}
              loading={saving}
            >
              Archive
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}
