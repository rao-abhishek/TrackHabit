// ============================================================================
// Root Layout
// ============================================================================

import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';

import { ToastProvider } from '@/context/toast-context';
import { AuthProvider } from '@/context/auth-context';
import { HabitProvider } from '@/context/habit-context';
import { ToastContainer } from '@/components/ui/toast-container';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TrackHabit | Gamified Habit Tracker',
  description: 'Level up your life by tracking habits and earning rewards.',
};

export const viewport: Viewport = {
  themeColor: '#0a0a0f',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} dark`}>
      <body className="min-h-screen font-sans selection:bg-brand-500/30">
        <ToastProvider>
          <AuthProvider>
            <HabitProvider>
              {children}
              <ToastContainer />
            </HabitProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
