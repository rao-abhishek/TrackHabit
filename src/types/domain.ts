// ============================================================================
// Domain Types & Enums
// ============================================================================
// Business-layer types decoupled from database representation.

export enum HabitFrequency {
  Daily = 'daily',
  Weekly = 'weekly',
}

export enum TransactionType {
  HabitComplete = 'habit_complete',
  HabitUndo = 'habit_undo',
  RewardPurchase = 'reward_purchase',
}

export enum RewardCategory {
  PowerUp = 'power_up',
  Cosmetic = 'cosmetic',
  Achievement = 'achievement',
}

export enum ContributionLevel {
  None = 0,
  Low = 1,
  Medium = 2,
  High = 3,
  Max = 4,
}

// ============================================================================
// Domain Models
// ============================================================================

export interface Habit {
  id: string;
  userId: string;
  name: string;
  frequency: HabitFrequency;
  pointValue: number;
  isActive: boolean;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  userId: string;
  habitId: string;
  completedDate: string; // YYYY-MM-DD local date string
  createdAt: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  totalPoints: number;
  streakFreezes: number;
  createdAt: string;
  updatedAt: string;
}

export interface RewardItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  category: RewardCategory;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  isActiveToday: boolean;
}

export interface DayContribution {
  date: string; // YYYY-MM-DD
  count: number;
  level: ContributionLevel;
}

// ============================================================================
// Input Types for Creation/Update
// ============================================================================

export interface CreateHabitInput {
  name: string;
  frequency: HabitFrequency;
  pointValue: number;
  color: string;
  icon: string;
}

export interface UpdateHabitInput {
  name?: string;
  frequency?: HabitFrequency;
  pointValue?: number;
  isActive?: boolean;
  color?: string;
  icon?: string;
}
