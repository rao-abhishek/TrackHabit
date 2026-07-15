import { RewardItem, RewardCategory } from '@/types/domain';

// ============================================================================
// Application Constants
// ============================================================================

export const STREAK_FREEZE_COST = 200;
export const DEFAULT_POINT_VALUE = 10;
export const CONTRIBUTION_GRID_DAYS = 365;
export const MAX_HABITS = 20;
export const TOAST_DURATION_MS = 4000;
export const LOCAL_USER_ID = 'local-user-00000000-0000-0000-0000-000000000000';
export const LOCAL_USER_EMAIL = 'local@trackhabit.dev';

// ============================================================================
// Habit Customization Options
// ============================================================================

export const HABIT_COLORS: readonly string[] = [
  '#22c55e', '#8b5cf6', '#f59e0b', '#06b6d4',
  '#f43f5e', '#ec4899', '#3b82f6', '#14b8a6',
  '#a855f7', '#ef4444', '#84cc16', '#0ea5e9',
] as const;

export const HABIT_ICONS: readonly string[] = [
  '🏃', '📚', '💧', '🧘', '💪', '🎯', '✍️', '🛌',
  '🥗', '🎨', '🎸', '🧠', '💊', '🌅', '🚶', '📝',
  '🏋️', '🚴', '🧹', '💰', '🌿', '☕', '🎮', '🐕',
] as const;

// ============================================================================
// Rewards Shop Items
// ============================================================================

export const REWARDS_CATALOG: readonly RewardItem[] = [
  {
    id: 'streak_freeze',
    name: 'Streak Freeze',
    description: 'Protect your streak for one missed day. Auto-applied when you break a streak.',
    cost: 200,
    icon: '🧊',
    category: RewardCategory.PowerUp,
  },
  {
    id: 'double_points',
    name: 'Double Points Day',
    description: 'Earn 2× points on all habit completions for 24 hours.',
    cost: 500,
    icon: '⚡',
    category: RewardCategory.PowerUp,
  },
  {
    id: 'golden_badge',
    name: 'Golden Badge',
    description: 'A prestigious golden profile badge visible on your dashboard.',
    cost: 1000,
    icon: '🏅',
    category: RewardCategory.Achievement,
  },
  {
    id: 'fire_theme',
    name: 'Fire Theme',
    description: 'Unlock the blazing fire color theme for your contribution grid.',
    cost: 750,
    icon: '🔥',
    category: RewardCategory.Cosmetic,
  },
  {
    id: 'zen_master',
    name: 'Zen Master Title',
    description: 'Unlock the exclusive "Zen Master" title for your profile.',
    cost: 1500,
    icon: '🧘',
    category: RewardCategory.Achievement,
  },
  {
    id: 'night_owl',
    name: 'Night Owl Theme',
    description: 'A deep indigo theme for those late-night habit completions.',
    cost: 600,
    icon: '🦉',
    category: RewardCategory.Cosmetic,
  },
] as const;

// ============================================================================
// localStorage Keys
// ============================================================================

export const LS_KEYS = {
  PROFILE: 'trackhabit_profile',
  HABITS: 'trackhabit_habits',
  HABIT_LOGS: 'trackhabit_habit_logs',
  AUTH: 'trackhabit_auth',
} as const;
