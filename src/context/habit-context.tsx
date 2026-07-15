// ============================================================================
// Habit Context — Core Business Logic Layer
// ============================================================================
// Manages habits, logs, points, and streak data.
// Implements entry-level locking for race condition prevention.

'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import type { LockMap } from '@/types/api';
import type { UserProfile, Habit, HabitLog, CreateHabitInput, UpdateHabitInput, StreakInfo, DayContribution } from '@/types/domain';
import { useAuth } from './auth-context';
import { useToast } from './toast-context';
import { getDataService } from '@/lib/services/data-service-factory';
import { getLocalToday, getDaysAgo } from '@/lib/utils/date';
import { getPointsDelta, canAffordPurchase } from '@/lib/utils/points';
import { calculateStreakInfo, buildContributionData, getTotalCompletions, getActiveDays } from '@/lib/utils/streaks';
import { STREAK_FREEZE_COST, CONTRIBUTION_GRID_DAYS } from '@/lib/constants';

// ============================================================================
// Context Value Interface
// ============================================================================

interface HabitContextValue {
  // State
  profile: UserProfile | null;
  habits: Habit[];
  todayLogs: HabitLog[];
  allLogs: HabitLog[];
  loading: boolean;
  locks: LockMap;

  // Derived Data
  streakInfo: StreakInfo;
  contributions: DayContribution[];
  totalCompletions: number;
  activeDays: number;
  completionRate: number;

  // Actions
  createHabit: (input: CreateHabitInput) => Promise<void>;
  updateHabit: (habitId: string, updates: UpdateHabitInput) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;
  toggleHabitCompletion: (habitId: string, pointValue: number) => Promise<void>;
  purchaseReward: (rewardId: string, cost: number) => Promise<boolean>;
  refreshData: () => Promise<void>;
}

const HabitContext = createContext<HabitContextValue | null>(null);

// ============================================================================
// Provider
// ============================================================================

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const { auth } = useAuth();
  const { addToast } = useToast();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [todayLogs, setTodayLogs] = useState<HabitLog[]>([]);
  const [allLogs, setAllLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [locks, setLocks] = useState<LockMap>({});

  // Ref to track the latest userId without causing effect re-runs
  const userIdRef = useRef<string | null>(null);

  // --------------------------------------------------------------------------
  // Data Loading
  // --------------------------------------------------------------------------

  const loadData = useCallback(async (userId: string) => {
    const service = getDataService();
    try {
      setLoading(true);

      const [profileData, habitsData, todayLogsData, allLogsData] = await Promise.all([
        service.getProfile(userId),
        service.getHabits(userId),
        service.getHabitLogs(userId, getLocalToday(), getLocalToday()),
        service.getAllHabitLogs(userId),
      ]);

      // Auto-create profile if it doesn't exist (local mode edge case)
      let finalProfile = profileData;
      if (!finalProfile) {
        finalProfile = await service.createProfile(userId, 'Habit Hero');
      }

      setProfile(finalProfile);
      setHabits(habitsData);
      setTodayLogs(todayLogsData);
      setAllLogs(allLogsData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load data';
      addToast({ type: 'error', title: 'Load Error', message });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  // Load data when user authenticates
  useEffect(() => {
    if (auth.status === 'authenticated' && auth.userId) {
      userIdRef.current = auth.userId;
      loadData(auth.userId);
    } else if (auth.status === 'unauthenticated') {
      setLoading(false);
      setProfile(null);
      setHabits([]);
      setTodayLogs([]);
      setAllLogs([]);
    }
  }, [auth.status, auth.userId, loadData]);

  // --------------------------------------------------------------------------
  // Derived Data
  // --------------------------------------------------------------------------

  const streakInfo = calculateStreakInfo(allLogs);
  const contributions = buildContributionData(allLogs);
  const totalCompletions = getTotalCompletions(allLogs);
  const activeDays = getActiveDays(allLogs);

  // Calculate completion rate: % of possible daily completions over last 30 days
  const completionRate = (() => {
    if (habits.length === 0) return 0;
    const dailyHabits = habits.filter((h) => h.frequency === 'daily').length;
    if (dailyHabits === 0) return 0;
    const last30Days = 30;
    const possibleCompletions = dailyHabits * last30Days;
    const thirtyDaysAgo = getDaysAgo(last30Days);
    const recentLogs = allLogs.filter(
      (l) => l.completedDate >= thirtyDaysAgo && habits.some((h) => h.id === l.habitId && h.frequency === 'daily')
    );
    return Math.min(100, Math.round((recentLogs.length / possibleCompletions) * 100));
  })();

  // --------------------------------------------------------------------------
  // Lock Helpers (Race Condition Prevention)
  // --------------------------------------------------------------------------

  const acquireLock = useCallback((key: string): boolean => {
    let acquired = false;
    setLocks((prev) => {
      if (prev[key]) {
        acquired = false;
        return prev;
      }
      acquired = true;
      return { ...prev, [key]: true };
    });
    return acquired;
  }, []);

  const releaseLock = useCallback((key: string) => {
    setLocks((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  // --------------------------------------------------------------------------
  // Habit CRUD Actions
  // --------------------------------------------------------------------------

  const createHabit = useCallback(async (input: CreateHabitInput) => {
    const userId = userIdRef.current;
    if (!userId) return;

    const service = getDataService();
    try {
      const newHabit = await service.createHabit(userId, input);
      setHabits((prev) => [...prev, newHabit]);
      addToast({ type: 'success', title: 'Habit Created', message: `"${input.name}" is ready to track!` });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create habit';
      addToast({ type: 'error', title: 'Error', message });
    }
  }, [addToast]);

  const updateHabit = useCallback(async (habitId: string, updates: UpdateHabitInput) => {
    const service = getDataService();
    try {
      const updated = await service.updateHabit(habitId, updates);
      setHabits((prev) => prev.map((h) => (h.id === habitId ? updated : h)));
      addToast({ type: 'success', title: 'Habit Updated', message: 'Changes saved successfully.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update habit';
      addToast({ type: 'error', title: 'Error', message });
    }
  }, [addToast]);

  const deleteHabit = useCallback(async (habitId: string) => {
    const service = getDataService();
    try {
      await service.deleteHabit(habitId);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
      addToast({ type: 'info', title: 'Habit Archived', message: 'Habit has been archived.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete habit';
      addToast({ type: 'error', title: 'Error', message });
    }
  }, [addToast]);

  // --------------------------------------------------------------------------
  // Toggle Habit Completion (with locking)
  // --------------------------------------------------------------------------

  const toggleHabitCompletion = useCallback(async (habitId: string, pointValue: number) => {
    const userId = userIdRef.current;
    if (!userId) return;

    const lockKey = `toggle-${habitId}`;

    // Synchronous lock check via ref pattern
    // We use a functional setState to atomically check & set the lock
    const lockAcquired = await new Promise<boolean>((resolve) => {
      setLocks((prev) => {
        if (prev[lockKey]) {
          resolve(false);
          return prev;
        }
        resolve(true);
        return { ...prev, [lockKey]: true };
      });
    });

    if (!lockAcquired) {
      return; // Request in flight — reject duplicate click
    }

    const today = getLocalToday();
    const isCurrentlyCompleted = todayLogs.some(
      (l) => l.habitId === habitId && l.completedDate === today
    );

    const service = getDataService();

    try {
      if (isCurrentlyCompleted) {
        // Unchecking: remove log and subtract points
        await service.removeCompletion(userId, habitId, today);
        const delta = getPointsDelta(pointValue, false);
        const updatedProfile = await service.updatePoints(userId, delta);

        setTodayLogs((prev) =>
          prev.filter((l) => !(l.habitId === habitId && l.completedDate === today))
        );
        setAllLogs((prev) =>
          prev.filter((l) => !(l.habitId === habitId && l.completedDate === today))
        );
        setProfile(updatedProfile);
      } else {
        // Checking: add log and add points
        const newLog = await service.logCompletion(userId, habitId, today);
        const delta = getPointsDelta(pointValue, true);
        const updatedProfile = await service.updatePoints(userId, delta);

        setTodayLogs((prev) => [...prev, newLog]);
        setAllLogs((prev) => [...prev, newLog]);
        setProfile(updatedProfile);

        addToast({
          type: 'success',
          title: `+${pointValue} points!`,
          message: 'Keep up the great work! 🔥',
          duration: 2000,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to toggle habit';
      addToast({ type: 'error', title: 'Error', message });
    } finally {
      // Always release the lock
      setLocks((prev) => {
        const next = { ...prev };
        delete next[lockKey];
        return next;
      });
    }
  }, [todayLogs, addToast]);

  // --------------------------------------------------------------------------
  // Reward Purchase (with financial guards)
  // --------------------------------------------------------------------------

  const purchaseReward = useCallback(async (rewardId: string, cost: number): Promise<boolean> => {
    const userId = userIdRef.current;
    if (!userId || !profile) return false;

    // Financial bounds check: short-circuit if insufficient balance
    if (!canAffordPurchase(profile.totalPoints, cost)) {
      addToast({
        type: 'warning',
        title: 'Insufficient Points',
        message: `You need ${cost} points but only have ${profile.totalPoints}. Keep completing habits!`,
      });
      return false;
    }

    const lockKey = `purchase-${rewardId}`;
    const lockAcquired = await new Promise<boolean>((resolve) => {
      setLocks((prev) => {
        if (prev[lockKey]) {
          resolve(false);
          return prev;
        }
        resolve(true);
        return { ...prev, [lockKey]: true };
      });
    });

    if (!lockAcquired) return false;

    const service = getDataService();

    try {
      // Deduct points
      const updatedProfile = await service.updatePoints(userId, -cost);

      // Apply reward-specific effects
      if (rewardId === 'streak_freeze') {
        const profileWithFreeze = await service.updateStreakFreezes(userId, 1);
        setProfile(profileWithFreeze);
        addToast({
          type: 'success',
          title: 'Streak Freeze Acquired! 🧊',
          message: `You now have ${profileWithFreeze.streakFreezes} streak freeze(s).`,
        });
      } else {
        setProfile(updatedProfile);
        addToast({
          type: 'success',
          title: 'Reward Unlocked! 🎉',
          message: `You spent ${cost} points. Enjoy your reward!`,
        });
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Purchase failed';
      addToast({ type: 'error', title: 'Purchase Error', message });
      return false;
    } finally {
      setLocks((prev) => {
        const next = { ...prev };
        delete next[lockKey];
        return next;
      });
    }
  }, [profile, addToast]);

  // --------------------------------------------------------------------------
  // Refresh
  // --------------------------------------------------------------------------

  const refreshData = useCallback(async () => {
    const userId = userIdRef.current;
    if (userId) {
      await loadData(userId);
    }
  }, [loadData]);

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------

  return (
    <HabitContext.Provider
      value={{
        profile,
        habits,
        todayLogs,
        allLogs,
        loading,
        locks,
        streakInfo,
        contributions,
        totalCompletions,
        activeDays,
        completionRate,
        createHabit,
        updateHabit,
        deleteHabit,
        toggleHabitCompletion,
        purchaseReward,
        refreshData,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
}

export function useHabits(): HabitContextValue {
  const ctx = useContext(HabitContext);
  if (!ctx) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return ctx;
}
