// ============================================================================
// Streak Calculation Utilities
// ============================================================================

import { getLocalToday, addDays, daysBetween } from './date';
import type { HabitLog } from '@/types/domain';
import type { StreakInfo, ContributionLevel, DayContribution } from '@/types/domain';
import { ContributionLevel as CLevel, HabitFrequency } from '@/types/domain';
import { CONTRIBUTION_GRID_DAYS } from '@/lib/constants';

/**
 * Calculates streak information for a set of habit logs.
 * A "streak" counts consecutive days (going backwards from today)
 * where at least one habit was completed.
 */
export function calculateStreakInfo(logs: HabitLog[]): StreakInfo {
  if (logs.length === 0) {
    return { currentStreak: 0, longestStreak: 0, isActiveToday: false };
  }

  // Build a Set of unique completion dates for O(1) lookups
  const completedDates = new Set<string>();
  for (const log of logs) {
    completedDates.add(log.completedDate);
  }

  const today = getLocalToday();
  const isActiveToday = completedDates.has(today);

  // Calculate current streak: count backwards from today (or yesterday if not active today)
  let currentStreak = 0;
  const startOffset = isActiveToday ? 0 : 1;

  for (let i = startOffset; ; i++) {
    const checkDate = addDays(today, -i);
    if (completedDates.has(checkDate)) {
      currentStreak++;
    } else {
      break;
    }
  }

  // If not active today, streak is from yesterday backwards
  // (already handled by startOffset)

  // Calculate longest streak across all time
  // Sort all unique dates and find the longest consecutive run
  const sortedDates = Array.from(completedDates).sort();
  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate: string | null = null;

  for (const dateStr of sortedDates) {
    if (previousDate === null) {
      runningStreak = 1;
    } else {
      const gap = daysBetween(previousDate, dateStr);
      if (gap === 1) {
        runningStreak++;
      } else {
        runningStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = dateStr;
  }

  return {
    currentStreak,
    longestStreak,
    isActiveToday,
  };
}

/**
 * Calculates per-habit streak (consecutive completions for a single habit).
 */
export function calculateHabitStreak(
  logs: HabitLog[],
  habitId: string,
  frequency: HabitFrequency
): number {
  const habitLogs = logs.filter((l) => l.habitId === habitId);
  if (habitLogs.length === 0) return 0;

  const completedDates = new Set(habitLogs.map((l) => l.completedDate));
  const today = getLocalToday();
  let streak = 0;

  if (frequency === HabitFrequency.Daily) {
    // Count consecutive days backwards
    const startOffset = completedDates.has(today) ? 0 : 1;
    for (let i = startOffset; ; i++) {
      const checkDate = addDays(today, -i);
      if (completedDates.has(checkDate)) {
        streak++;
      } else {
        break;
      }
    }
  } else {
    // Weekly: count consecutive weeks with at least one completion
    // Start from the current week and go backwards
    const currentDate = new Date();
    const dayOfWeek = currentDate.getDay();
    const weekStart = new Date(currentDate);
    weekStart.setDate(currentDate.getDate() - dayOfWeek);

    for (let weekOffset = 0; ; weekOffset++) {
      const checkStart = new Date(weekStart);
      checkStart.setDate(weekStart.getDate() - weekOffset * 7);

      let foundInWeek = false;
      for (let d = 0; d < 7; d++) {
        const checkDay = new Date(checkStart);
        checkDay.setDate(checkStart.getDate() + d);
        const year = checkDay.getFullYear();
        const month = String(checkDay.getMonth() + 1).padStart(2, '0');
        const day = String(checkDay.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        if (completedDates.has(dateStr)) {
          foundInWeek = true;
          break;
        }
      }

      if (foundInWeek) {
        streak++;
      } else {
        // Allow skipping current week if no completion yet
        if (weekOffset === 0) {
          continue;
        }
        break;
      }
    }
  }

  return streak;
}

/**
 * Builds the 365-day contribution data for the SVG grid.
 * Each day contains the count of habit completions and an intensity level.
 */
export function buildContributionData(logs: HabitLog[]): DayContribution[] {
  // Count completions per date
  const countMap = new Map<string, number>();
  for (const log of logs) {
    const current = countMap.get(log.completedDate) ?? 0;
    countMap.set(log.completedDate, current + 1);
  }

  // Find the max count for relative level calculation
  let maxCount = 0;
  for (const count of countMap.values()) {
    if (count > maxCount) maxCount = count;
  }

  // Generate contribution data for each of the last CONTRIBUTION_GRID_DAYS days
  const contributions: DayContribution[] = [];
  const today = getLocalToday();

  for (let i = CONTRIBUTION_GRID_DAYS - 1; i >= 0; i--) {
    const dateStr = addDays(today, -i);
    const count = countMap.get(dateStr) ?? 0;
    const level = computeContributionLevel(count, maxCount);
    contributions.push({ date: dateStr, count, level });
  }

  return contributions;
}

/**
 * Maps a raw count to a ContributionLevel based on relative intensity.
 */
function computeContributionLevel(count: number, maxCount: number): ContributionLevel {
  if (count === 0) return CLevel.None;
  if (maxCount === 0) return CLevel.None;

  const ratio = count / maxCount;

  if (ratio >= 0.75) return CLevel.Max;
  if (ratio >= 0.5) return CLevel.High;
  if (ratio >= 0.25) return CLevel.Medium;
  return CLevel.Low;
}

/**
 * Returns the total number of completions across all time.
 */
export function getTotalCompletions(logs: HabitLog[]): number {
  return logs.length;
}

/**
 * Returns the number of unique active days (days with at least one completion).
 */
export function getActiveDays(logs: HabitLog[]): number {
  const uniqueDates = new Set(logs.map((l) => l.completedDate));
  return uniqueDates.size;
}
