// ============================================================================
// Card Component — Design System Primitive
// ============================================================================

'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-6',
} as const;

export function Card({
  children,
  className = '',
  glow = false,
  hover = false,
  padding = 'md',
}: CardProps) {
  return (
    <div
      className={`
        bg-surface-100/80 backdrop-blur-sm
        border border-surface-300/50 rounded-2xl
        ${paddingClasses[padding]}
        ${glow ? 'animate-pulse-glow' : ''}
        ${hover ? 'hover:border-surface-400 hover:bg-surface-100 transition-all duration-300' : ''}
        ${className}
      `.trim()}
    >
      {children}
    </div>
  );
}
