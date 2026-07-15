// ============================================================================
// HydrationGuard — Prevents SSR/Client HTML Mismatches
// ============================================================================

'use client';

import React from 'react';
import { useMounted } from '@/hooks/use-mounted';

interface HydrationGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Renders children only after client-side mount.
 * During SSR and first render, shows the fallback (or nothing).
 * Use this to wrap any UI that depends on browser-only state:
 * - localStorage values
 * - Date/timezone calculations
 * - window dimensions
 */
export function HydrationGuard({ children, fallback }: HydrationGuardProps) {
  const mounted = useMounted();

  if (!mounted) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}

/**
 * Skeleton placeholder for loading states during hydration.
 */
export function HydrationSkeleton({
  className = '',
  height = 'h-8',
  width = 'w-full',
}: {
  className?: string;
  height?: string;
  width?: string;
}) {
  return (
    <div
      className={`
        ${height} ${width} rounded-xl
        bg-surface-200 animate-shimmer
        bg-gradient-to-r from-surface-200 via-surface-300 to-surface-200
        bg-[length:200%_100%]
        ${className}
      `}
    />
  );
}
