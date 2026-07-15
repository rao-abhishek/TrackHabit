// ============================================================================
// Database Row Types
// ============================================================================
// These interfaces mirror the PostgreSQL schema exactly.
// They represent the raw shape of data as stored in Supabase tables.

export interface ProfileRow {
  id: string;
  user_id: string;
  display_name: string;
  total_points: number;
  streak_freezes: number;
  created_at: string;
  updated_at: string;
}

export interface HabitRow {
  id: string;
  user_id: string;
  name: string;
  frequency: 'daily' | 'weekly';
  point_value: number;
  is_active: boolean;
  color: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface HabitLogRow {
  id: string;
  user_id: string;
  habit_id: string;
  completed_date: string;
  created_at: string;
}

// ============================================================================
// Database Insert/Update DTOs
// ============================================================================

export interface ProfileInsert {
  user_id: string;
  display_name?: string;
  total_points?: number;
  streak_freezes?: number;
}

export interface ProfileUpdate {
  display_name?: string;
  total_points?: number;
  streak_freezes?: number;
}

export interface HabitInsert {
  user_id: string;
  name: string;
  frequency?: 'daily' | 'weekly';
  point_value?: number;
  is_active?: boolean;
  color?: string;
  icon?: string;
}

export interface HabitUpdate {
  name?: string;
  frequency?: 'daily' | 'weekly';
  point_value?: number;
  is_active?: boolean;
  color?: string;
  icon?: string;
}

export interface HabitLogInsert {
  user_id: string;
  habit_id: string;
  completed_date: string;
}
