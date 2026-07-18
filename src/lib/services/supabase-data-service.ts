// ============================================================================
// Supabase Data Service Implementation
// ============================================================================

import type { SupabaseClient } from '@supabase/supabase-js';
import type { IDataService } from './data-service.interface';
import type { UserProfile, Habit, HabitLog, CreateHabitInput, UpdateHabitInput } from '@/types/domain';
import type { ProfileRow, HabitRow, HabitLogRow } from '@/types/database';
import { HabitFrequency } from '@/types/domain';
import { calculateNewPoints } from '@/lib/utils/points';

export class SupabaseDataService implements IDataService {
  constructor(private readonly client: SupabaseClient) {}

  // --------------------------------------------------------------------------
  // Profile Operations
  // --------------------------------------------------------------------------

  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // No rows returned
      throw new Error(`Failed to fetch profile: ${error.message}`);
    }

    return mapProfileRow(data as ProfileRow);
  }

  async createProfile(userId: string, displayName: string): Promise<UserProfile> {
    const { data, error } = await this.client
      .from('profiles')
      .insert({ user_id: userId, display_name: displayName })
      .select()
      .single();

    if (error) {
      // If the profile already exists (DB trigger beat us to it), just fetch it
      if (error.code === '23505') {
        const existing = await this.getProfile(userId);
        if (existing) return existing;
      }
      throw new Error(`Failed to create profile: ${error.message}`);
    }
    return mapProfileRow(data as ProfileRow);
  }

  async updatePoints(userId: string, delta: number): Promise<UserProfile> {
    // Fetch current points first for bounds checking
    const profile = await this.getProfile(userId);
    if (!profile) throw new Error('Profile not found');

    const newPoints = calculateNewPoints(profile.totalPoints, delta);

    const { data, error } = await this.client
      .from('profiles')
      .update({ total_points: newPoints })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update points: ${error.message}`);
    return mapProfileRow(data as ProfileRow);
  }

  async updateStreakFreezes(userId: string, delta: number): Promise<UserProfile> {
    const profile = await this.getProfile(userId);
    if (!profile) throw new Error('Profile not found');

    const newFreezes = Math.max(0, profile.streakFreezes + delta);

    const { data, error } = await this.client
      .from('profiles')
      .update({ streak_freezes: newFreezes })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update streak freezes: ${error.message}`);
    return mapProfileRow(data as ProfileRow);
  }

  // --------------------------------------------------------------------------
  // Habit CRUD
  // --------------------------------------------------------------------------

  async getHabits(userId: string): Promise<Habit[]> {
    const { data, error } = await this.client
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) throw new Error(`Failed to fetch habits: ${error.message}`);
    return (data as HabitRow[]).map(mapHabitRow);
  }

  async createHabit(userId: string, input: CreateHabitInput): Promise<Habit> {
    const { data, error } = await this.client
      .from('habits')
      .insert({
        user_id: userId,
        name: input.name,
        frequency: input.frequency,
        point_value: input.pointValue,
        color: input.color,
        icon: input.icon,
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to create habit: ${error.message}`);
    return mapHabitRow(data as HabitRow);
  }

  async updateHabit(habitId: string, updates: UpdateHabitInput): Promise<Habit> {
    const updatePayload: Record<string, unknown> = {};
    if (updates.name !== undefined) updatePayload['name'] = updates.name;
    if (updates.frequency !== undefined) updatePayload['frequency'] = updates.frequency;
    if (updates.pointValue !== undefined) updatePayload['point_value'] = updates.pointValue;
    if (updates.isActive !== undefined) updatePayload['is_active'] = updates.isActive;
    if (updates.color !== undefined) updatePayload['color'] = updates.color;
    if (updates.icon !== undefined) updatePayload['icon'] = updates.icon;

    const { data, error } = await this.client
      .from('habits')
      .update(updatePayload)
      .eq('id', habitId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update habit: ${error.message}`);
    return mapHabitRow(data as HabitRow);
  }

  async deleteHabit(habitId: string): Promise<void> {
    // Soft delete: set is_active = false
    const { error } = await this.client
      .from('habits')
      .update({ is_active: false })
      .eq('id', habitId);

    if (error) throw new Error(`Failed to delete habit: ${error.message}`);
  }

  // --------------------------------------------------------------------------
  // Habit Log Operations
  // --------------------------------------------------------------------------

  async getHabitLogs(userId: string, startDate: string, endDate: string): Promise<HabitLog[]> {
    const { data, error } = await this.client
      .from('habit_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('completed_date', startDate)
      .lte('completed_date', endDate)
      .order('completed_date', { ascending: true });

    if (error) throw new Error(`Failed to fetch habit logs: ${error.message}`);
    return (data as HabitLogRow[]).map(mapHabitLogRow);
  }

  async getAllHabitLogs(userId: string): Promise<HabitLog[]> {
    const { data, error } = await this.client
      .from('habit_logs')
      .select('*')
      .eq('user_id', userId)
      .order('completed_date', { ascending: true });

    if (error) throw new Error(`Failed to fetch all habit logs: ${error.message}`);
    return (data as HabitLogRow[]).map(mapHabitLogRow);
  }

  async logCompletion(userId: string, habitId: string, completedDate: string): Promise<HabitLog> {
    const { data, error } = await this.client
      .from('habit_logs')
      .insert({
        user_id: userId,
        habit_id: habitId,
        completed_date: completedDate,
      })
      .select()
      .single();

    if (error) {
      // Handle unique constraint violation gracefully
      if (error.code === '23505') {
        throw new Error('This habit has already been logged for today.');
      }
      throw new Error(`Failed to log completion: ${error.message}`);
    }

    return mapHabitLogRow(data as HabitLogRow);
  }

  async removeCompletion(userId: string, habitId: string, completedDate: string): Promise<void> {
    const { error } = await this.client
      .from('habit_logs')
      .delete()
      .eq('user_id', userId)
      .eq('habit_id', habitId)
      .eq('completed_date', completedDate);

    if (error) throw new Error(`Failed to remove completion: ${error.message}`);
  }
}

// ============================================================================
// Row-to-Domain Mappers
// ============================================================================

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    userId: row.user_id,
    displayName: row.display_name,
    totalPoints: row.total_points,
    streakFreezes: row.streak_freezes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapHabitRow(row: HabitRow): Habit {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    frequency: row.frequency === 'weekly' ? HabitFrequency.Weekly : HabitFrequency.Daily,
    pointValue: row.point_value,
    isActive: row.is_active,
    color: row.color,
    icon: row.icon,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapHabitLogRow(row: HabitLogRow): HabitLog {
  return {
    id: row.id,
    userId: row.user_id,
    habitId: row.habit_id,
    completedDate: row.completed_date,
    createdAt: row.created_at,
  };
}
