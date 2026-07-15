// ============================================================================
// Main Dashboard Page
// ============================================================================

'use client';

import React from 'react';
import { HabitList } from '@/components/habits/habit-list';
import { ContributionGrid } from '@/components/grid/contribution-grid';
import { StatsPanel } from '@/components/stats/stats-panel';
import { RewardsShop } from '@/components/rewards/rewards-shop';
import { AuthScreen } from '@/components/auth/auth-screen';
import { useAuth } from '@/context/auth-context';

export default function DashboardPage() {
  const { auth } = useAuth();

  if (auth.status === 'unauthenticated') {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
        <header className="mb-12 text-center">
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center justify-center gap-3">
            <span className="text-brand-500">Track</span>Habit
          </h1>
        </header>
        <AuthScreen />
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 animate-fade-in">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            <span className="text-brand-500">Track</span>Habit
          </h1>
          <p className="text-gray-400 mt-1">Level up your life, one habit at a time.</p>
        </div>
        
        {auth.status === 'authenticated' && auth.email !== 'local@trackhabit.dev' && (
          <div className="px-3 py-1.5 rounded-full bg-surface-200 border border-surface-300/50 text-xs text-gray-400">
            Signed in as <span className="text-gray-200 font-medium">{auth.email}</span>
          </div>
        )}
        
        {auth.status === 'authenticated' && auth.email === 'local@trackhabit.dev' && (
          <div className="px-3 py-1.5 rounded-full bg-accent-amber/10 border border-accent-amber/30 text-xs text-accent-amber">
            Running in Local Storage Mode
          </div>
        )}
      </header>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (Habits) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-8">
          <HabitList />
        </div>

        {/* Right Column (Metrics & Rewards) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-8 flex flex-col">
          <StatsPanel />
          <div className="overflow-hidden rounded-2xl border border-surface-300/50 bg-surface-100/50">
            <ContributionGrid />
          </div>
          <RewardsShop />
        </div>
      </div>
    </main>
  );
}
