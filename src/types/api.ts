// ============================================================================
// API & State Types
// ============================================================================
// Generic response wrappers, mutation states, auth states, and UI types.

export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
}

export interface MutationState {
  loading: boolean;
  error: ApiError | null;
  success: boolean;
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export interface AuthState {
  status: AuthStatus;
  userId: string | null;
  email: string | null;
  error: ApiError | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration: number;
}

export type LockMap = Record<string, boolean>;

export interface HabitContextState {
  profile: UserProfile | null;
  habits: Habit[];
  todayLogs: HabitLog[];
  allLogs: HabitLog[];
  loading: boolean;
  error: ApiError | null;
  locks: LockMap;
}

// Re-export domain types used in context for convenience
import type { UserProfile, Habit, HabitLog } from './domain';
export type { UserProfile, Habit, HabitLog };
