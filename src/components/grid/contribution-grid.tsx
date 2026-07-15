// ============================================================================
// ContributionGrid — 365-Day SVG Habit Activity Visualization
// ============================================================================
// Built entirely from native React SVGs — zero third-party charting libraries.
// Performance-optimized with minimal DOM nodes and memo.

'use client';

import React, { useMemo, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { HydrationGuard, HydrationSkeleton } from '@/components/ui/hydration-guard';
import { useHabits } from '@/context/habit-context';
import type { DayContribution } from '@/types/domain';
import { ContributionLevel } from '@/types/domain';
import { getMonthLabel, formatDisplayDate, getDayOfWeek } from '@/lib/utils/date';

// ============================================================================
// Constants
// ============================================================================

const CELL_SIZE = 13;
const CELL_GAP = 3;
const CELL_RADIUS = 2.5;
const GRID_PADDING_TOP = 24;
const GRID_PADDING_LEFT = 32;
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

// Color palette for contribution levels
const LEVEL_COLORS: Record<ContributionLevel, string> = {
  [ContributionLevel.None]: '#1a1a25',
  [ContributionLevel.Low]: '#0e4429',
  [ContributionLevel.Medium]: '#006d32',
  [ContributionLevel.High]: '#26a641',
  [ContributionLevel.Max]: '#39d353',
};

// ============================================================================
// Tooltip State
// ============================================================================

interface TooltipData {
  x: number;
  y: number;
  date: string;
  count: number;
}

// ============================================================================
// Component
// ============================================================================

export function ContributionGrid() {
  const { contributions } = useHabits();
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  // Build the grid layout: organize days into week columns
  const gridData = useMemo(() => {
    if (contributions.length === 0) return { weeks: [], monthLabels: [] };

    const weeks: DayContribution[][] = [];
    let currentWeek: DayContribution[] = [];

    // Pad the first week with empty days to align with correct day-of-week
    const firstDay = contributions[0];
    if (firstDay) {
      const startDow = getDayOfWeek(firstDay.date);
      for (let i = 0; i < startDow; i++) {
        currentWeek.push({ date: '', count: 0, level: ContributionLevel.None });
      }
    }

    for (const day of contributions) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    // Push remaining partial week
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    // Calculate month labels
    const monthLabels: { label: string; x: number }[] = [];
    let lastMonth = '';

    for (let weekIdx = 0; weekIdx < weeks.length; weekIdx++) {
      const week = weeks[weekIdx];
      if (!week) continue;

      for (const day of week) {
        if (!day.date) continue;
        const month = getMonthLabel(day.date);
        if (month !== lastMonth) {
          monthLabels.push({
            label: month,
            x: GRID_PADDING_LEFT + weekIdx * (CELL_SIZE + CELL_GAP),
          });
          lastMonth = month;
        }
        break; // Only check first real day in each week
      }
    }

    return { weeks, monthLabels };
  }, [contributions]);

  const handleCellHover = useCallback(
    (day: DayContribution, weekIdx: number, dayIdx: number) => {
      if (!day.date) return;
      setTooltip({
        x: GRID_PADDING_LEFT + weekIdx * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2,
        y: GRID_PADDING_TOP + dayIdx * (CELL_SIZE + CELL_GAP) - 8,
        date: day.date,
        count: day.count,
      });
    },
    []
  );

  const handleCellLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  // Calculate SVG dimensions
  const svgWidth =
    GRID_PADDING_LEFT + gridData.weeks.length * (CELL_SIZE + CELL_GAP) + 16;
  const svgHeight = GRID_PADDING_TOP + 7 * (CELL_SIZE + CELL_GAP) + 24;

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-display font-semibold text-white">
          Activity
        </h2>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span>Less</span>
          {[ContributionLevel.None, ContributionLevel.Low, ContributionLevel.Medium, ContributionLevel.High, ContributionLevel.Max].map(
            (level) => (
              <div
                key={level}
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: LEVEL_COLORS[level] }}
              />
            )
          )}
          <span>More</span>
        </div>
      </div>

      <HydrationGuard fallback={<HydrationSkeleton height="h-32" />}>
        <div className="overflow-x-auto -mx-1 px-1">
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="select-none"
          >
            {/* Month labels */}
            {gridData.monthLabels.map((m, i) => (
              <text
                key={`month-${i}`}
                x={m.x}
                y={14}
                fill="#6b7280"
                fontSize="10"
                fontFamily="var(--font-inter), system-ui, sans-serif"
              >
                {m.label}
              </text>
            ))}

            {/* Day-of-week labels */}
            {DAY_LABELS.map((label, i) => (
              label ? (
                <text
                  key={`dow-${i}`}
                  x={0}
                  y={GRID_PADDING_TOP + i * (CELL_SIZE + CELL_GAP) + CELL_SIZE - 2}
                  fill="#4b5563"
                  fontSize="9"
                  fontFamily="var(--font-inter), system-ui, sans-serif"
                >
                  {label}
                </text>
              ) : null
            ))}

            {/* Grid cells */}
            {gridData.weeks.map((week, weekIdx) =>
              week.map((day, dayIdx) => {
                if (!day.date) {
                  // Empty padding cell
                  return null;
                }

                const x = GRID_PADDING_LEFT + weekIdx * (CELL_SIZE + CELL_GAP);
                const y = GRID_PADDING_TOP + dayIdx * (CELL_SIZE + CELL_GAP);

                return (
                  <rect
                    key={day.date}
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    rx={CELL_RADIUS}
                    ry={CELL_RADIUS}
                    fill={LEVEL_COLORS[day.level]}
                    stroke={day.count > 0 ? LEVEL_COLORS[day.level] : '#23232f'}
                    strokeWidth={0.5}
                    className="transition-all duration-150 cursor-pointer hover:stroke-white/30"
                    onMouseEnter={() => handleCellHover(day, weekIdx, dayIdx)}
                    onMouseLeave={handleCellLeave}
                  />
                );
              })
            )}

            {/* Tooltip */}
            {tooltip && (
              <g>
                <rect
                  x={tooltip.x - 60}
                  y={tooltip.y - 32}
                  width={120}
                  height={28}
                  rx={6}
                  fill="#1f2937"
                  stroke="#374151"
                  strokeWidth={0.5}
                />
                <text
                  x={tooltip.x}
                  y={tooltip.y - 14}
                  fill="#e5e7eb"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="var(--font-inter), system-ui, sans-serif"
                >
                  {tooltip.count} completion{tooltip.count !== 1 ? 's' : ''} — {formatDisplayDate(tooltip.date)}
                </text>
              </g>
            )}
          </svg>
        </div>
      </HydrationGuard>
    </Card>
  );
}
