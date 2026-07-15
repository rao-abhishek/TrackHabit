// ============================================================================
// StatsPanel — Dashboard Metrics Overview
// ============================================================================

'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { HydrationGuard, HydrationSkeleton } from '@/components/ui/hydration-guard';
import { useHabits } from '@/context/habit-context';
import { getPlayerLevel, getLevelProgress } from '@/lib/utils/points';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  subtitle?: string;
}

function StatCard({ label, value, icon, color, subtitle }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-200/50 border border-surface-300/30">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ backgroundColor: `${color}15` }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl font-display font-bold text-white">{value}</p>
        <p className="text-xs text-gray-500 truncate">{label}</p>
        {subtitle && (
          <p className="text-[10px] text-gray-600 mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

export function StatsPanel() {
  const {
    profile,
    streakInfo,
    totalCompletions,
    activeDays,
    completionRate,
    habits,
    loading,
  } = useHabits();

  if (loading) {
    return (
      <Card>
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <HydrationSkeleton key={i} height="h-20" />
          ))}
        </div>
      </Card>
    );
  }

  const totalPoints = profile?.totalPoints ?? 0;
  const streakFreezes = profile?.streakFreezes ?? 0;
  const level = getPlayerLevel(totalPoints);
  const levelProgress = getLevelProgress(totalPoints);

  return (
    <HydrationGuard fallback={<HydrationSkeleton height="h-48" />}>
      <Card padding="md">
        {/* Level Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span
                className="text-sm font-display font-bold"
                style={{ color: level.color }}
              >
                Lv.{level.level} {level.title}
              </span>
            </div>
            <span className="text-xs text-gray-500 font-mono">
              {totalPoints.toLocaleString()} pts
            </span>
          </div>
          <div className="w-full h-2 bg-surface-300 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${levelProgress}%`,
                backgroundColor: level.color,
                boxShadow: `0 0 8px ${level.color}50`,
              }}
            />
          </div>
          <p className="text-[10px] text-gray-600 mt-1 text-right">
            {levelProgress}% to next level
          </p>
        </div>

        {/* Stat Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Current Streak"
            value={streakInfo.currentStreak}
            icon="🔥"
            color="#f59e0b"
            subtitle={streakInfo.isActiveToday ? 'Active today!' : 'Complete a habit'}
          />
          <StatCard
            label="Best Streak"
            value={streakInfo.longestStreak}
            icon="🏆"
            color="#8b5cf6"
          />
          <StatCard
            label="Completions"
            value={totalCompletions.toLocaleString()}
            icon="✅"
            color="#22c55e"
          />
          <StatCard
            label="Active Days"
            value={activeDays}
            icon="📅"
            color="#06b6d4"
          />
          <StatCard
            label="30d Rate"
            value={`${completionRate}%`}
            icon="📊"
            color="#ec4899"
          />
          <StatCard
            label="Streak Freezes"
            value={streakFreezes}
            icon="🧊"
            color="#3b82f6"
          />
        </div>
      </Card>
    </HydrationGuard>
  );
}
