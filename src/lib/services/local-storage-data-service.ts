// ============================================================================
// localStorage Data Service Implementation
// ============================================================================
// Fully typed local service layer backed by browser localStorage.
// Used when Supabase credentials are not configured, enabling
// the app to function beautifully out-of-the-box without any backend.

import type { IDataService } from './data-service.interface';
import type { UserProfile, Habit, HabitLog, CreateHabitInput, UpdateHabitInput } from '@/types/domain';
import { HabitFrequency } from '@/types/domain';
import { LS_KEYS } from '@/lib/constants';
import { calculateNewPoints } from '@/lib/utils/points';

// ============================================================================
// Helpers
// ============================================================================

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

function readStore<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeStore<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn(`[TrackHabit] Failed to write to localStorage key: ${key}`);
  }
}

// ============================================================================
// Service Implementation
// ============================================================================

export class LocalStorageDataService implements IDataService {
  // --------------------------------------------------------------------------
  // Profile Operations
  // --------------------------------------------------------------------------

  async getProfile(userId: string): Promise<UserProfile | null> {
    const profiles = readStore<UserProfile[]>(LS_KEYS.PROFILE) ?? [];
    return profiles.find((p) => p.userId === userId) ?? null;
  }

  async createProfile(userId: string, displayName: string): Promise<UserProfile> {
    const profiles = readStore<UserProfile[]>(LS_KEYS.PROFILE) ?? [];
    const now = new Date().toISOString();

    const profile: UserProfile = {
      id: generateId(),
      userId,
      displayName,
      totalPoints: 0,
      streakFreezes: 0,
      createdAt: now,
      updatedAt: now,
    };

    profiles.push(profile);
    writeStore(LS_KEYS.PROFILE, profiles);
    return profile;
  }

  async updatePoints(userId: string, delta: number): Promise<UserProfile> {
    const profiles = readStore<UserProfile[]>(LS_KEYS.PROFILE) ?? [];
    const idx = profiles.findIndex((p) => p.userId === userId);

    if (idx === -1) throw new Error('Profile not found');

    const profile = profiles[idx];
    if (!profile) throw new Error('Profile not found');

    profile.totalPoints = calculateNewPoints(profile.totalPoints, delta);
    profile.updatedAt = new Date().toISOString();

    profiles[idx] = profile;
    writeStore(LS_KEYS.PROFILE, profiles);
    return profile;
  }

  async updateStreakFreezes(userId: string, delta: number): Promise<UserProfile> {
    const profiles = readStore<UserProfile[]>(LS_KEYS.PROFILE) ?? [];
    const idx = profiles.findIndex((p) => p.userId === userId);

    if (idx === -1) throw new Error('Profile not found');

    const profile = profiles[idx];
    if (!profile) throw new Error('Profile not found');

    profile.streakFreezes = Math.max(0, profile.streakFreezes + delta);
    profile.updatedAt = new Date().toISOString();

    profiles[idx] = profile;
    writeStore(LS_KEYS.PROFILE, profiles);
    return profile;
  }

  // --------------------------------------------------------------------------
  // Habit CRUD
  // --------------------------------------------------------------------------

  async getHabits(userId: string): Promise<Habit[]> {
    const habits = readStore<Habit[]>(LS_KEYS.HABITS) ?? [];
    return habits.filter((h) => h.userId === userId && h.isActive);
  }

  async createHabit(userId: string, input: CreateHabitInput): Promise<Habit> {
    const habits = readStore<Habit[]>(LS_KEYS.HABITS) ?? [];
    const now = new Date().toISOString();

    const habit: Habit = {
      id: generateId(),
      userId,
      name: input.name,
      frequency: input.frequency,
      pointValue: input.pointValue,
      isActive: true,
      color: input.color,
      icon: input.icon,
      createdAt: now,
      updatedAt: now,
    };

    habits.push(habit);
    writeStore(LS_KEYS.HABITS, habits);
    return habit;
  }

  async updateHabit(habitId: string, updates: UpdateHabitInput): Promise<Habit> {
    const habits = readStore<Habit[]>(LS_KEYS.HABITS) ?? [];
    const idx = habits.findIndex((h) => h.id === habitId);

    if (idx === -1) throw new Error('Habit not found');

    const habit = habits[idx];
    if (!habit) throw new Error('Habit not found');

    if (updates.name !== undefined) habit.name = updates.name;
    if (updates.frequency !== undefined) habit.frequency = updates.frequency;
    if (updates.pointValue !== undefined) habit.pointValue = updates.pointValue;
    if (updates.isActive !== undefined) habit.isActive = updates.isActive;
    if (updates.color !== undefined) habit.color = updates.color;
    if (updates.icon !== undefined) habit.icon = updates.icon;
    habit.updatedAt = new Date().toISOString();

    habits[idx] = habit;
    writeStore(LS_KEYS.HABITS, habits);
    return habit;
  }

  async deleteHabit(habitId: string): Promise<void> {
    const habits = readStore<Habit[]>(LS_KEYS.HABITS) ?? [];
    const idx = habits.findIndex((h) => h.id === habitId);

    if (idx === -1) return;

    const habit = habits[idx];
    if (habit) {
      habit.isActive = false;
      habit.updatedAt = new Date().toISOString();
      habits[idx] = habit;
    }

    writeStore(LS_KEYS.HABITS, habits);
  }

  // --------------------------------------------------------------------------
  // Habit Log Operations
  // --------------------------------------------------------------------------

  async getHabitLogs(userId: string, startDate: string, endDate: string): Promise<HabitLog[]> {
    const logs = readStore<HabitLog[]>(LS_KEYS.HABIT_LOGS) ?? [];
    return logs.filter(
      (l) =>
        l.userId === userId &&
        l.completedDate >= startDate &&
        l.completedDate <= endDate
    );
  }

  async getAllHabitLogs(userId: string): Promise<HabitLog[]> {
    const logs = readStore<HabitLog[]>(LS_KEYS.HABIT_LOGS) ?? [];
    return logs.filter((l) => l.userId === userId);
  }

  async logCompletion(userId: string, habitId: string, completedDate: string): Promise<HabitLog> {
    const logs = readStore<HabitLog[]>(LS_KEYS.HABIT_LOGS) ?? [];

    // Enforce UNIQUE constraint: (user_id, habit_id, completed_date)
    const exists = logs.some(
      (l) =>
        l.userId === userId &&
        l.habitId === habitId &&
        l.completedDate === completedDate
    );

    if (exists) {
      throw new Error('This habit has already been logged for today.');
    }

    const log: HabitLog = {
      id: generateId(),
      userId,
      habitId,
      completedDate,
      createdAt: new Date().toISOString(),
    };

    logs.push(log);
    writeStore(LS_KEYS.HABIT_LOGS, logs);
    return log;
  }

  async removeCompletion(userId: string, habitId: string, completedDate: string): Promise<void> {
    const logs = readStore<HabitLog[]>(LS_KEYS.HABIT_LOGS) ?? [];
    const filtered = logs.filter(
      (l) =>
        !(l.userId === userId && l.habitId === habitId && l.completedDate === completedDate)
    );
    writeStore(LS_KEYS.HABIT_LOGS, filtered);
  }
}
