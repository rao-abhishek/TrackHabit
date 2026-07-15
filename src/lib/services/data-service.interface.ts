// ============================================================================
// Data Service Interface
// ============================================================================
// This interface defines the contract for all data access operations.
// Both the Supabase and localStorage implementations conform to this interface,
// enabling seamless runtime switching via the factory.

import type { UserProfile, Habit, HabitLog, CreateHabitInput, UpdateHabitInput } from '@/types/domain';

export interface IDataService {
  // ---- Profile Operations ----
  getProfile(userId: string): Promise<UserProfile | null>;
  createProfile(userId: string, displayName: string): Promise<UserProfile>;
  updatePoints(userId: string, delta: number): Promise<UserProfile>;
  updateStreakFreezes(userId: string, delta: number): Promise<UserProfile>;

  // ---- Habit CRUD ----
  getHabits(userId: string): Promise<Habit[]>;
  createHabit(userId: string, input: CreateHabitInput): Promise<Habit>;
  updateHabit(habitId: string, updates: UpdateHabitInput): Promise<Habit>;
  deleteHabit(habitId: string): Promise<void>;

  // ---- Habit Log Operations ----
  getHabitLogs(userId: string, startDate: string, endDate: string): Promise<HabitLog[]>;
  getAllHabitLogs(userId: string): Promise<HabitLog[]>;
  logCompletion(userId: string, habitId: string, completedDate: string): Promise<HabitLog>;
  removeCompletion(userId: string, habitId: string, completedDate: string): Promise<void>;
}
