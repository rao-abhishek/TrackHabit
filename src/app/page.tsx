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
import { useToast } from '@/context/toast-context';

export default function DashboardPage() {
  const { auth, signOut } = useAuth();
  const { addToast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut();
      addToast({ type: 'success', title: 'Signed out', message: 'See you next time!' });
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Failed to sign out.' });
    }
  };

  if (auth.status === 'unauthenticated' || auth.status === 'error') {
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
        
        <div className="flex items-center gap-3">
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

          {auth.email !== 'local@trackhabit.dev' && (
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-200 border border-surface-300/50 text-xs text-gray-400 hover:text-white hover:border-surface-400 hover:bg-surface-300 transition-all duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          )}
        </div>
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
