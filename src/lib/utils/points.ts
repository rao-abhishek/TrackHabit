// ============================================================================
// Points Utilities — Atomic Point Calculations with Bounds Checking
// ============================================================================

/**
 * Calculates new total points after adding a delta (positive or negative).
 * Enforces a floor of zero — rollbacks can never force points below 0.
 */
export function calculateNewPoints(currentPoints: number, delta: number): number {
  const result = currentPoints + delta;
  return Math.max(0, result);
}

/**
 * Validates whether a user can afford a purchase.
 * Returns true only if balance >= cost.
 */
export function canAffordPurchase(balance: number, cost: number): boolean {
  return balance >= cost;
}

/**
 * Calculates the points delta for a habit toggle action.
 * Completing a habit awards positive pointValue.
 * Unchecking a habit returns negative pointValue (for subtraction).
 */
export function getPointsDelta(pointValue: number, isCompleting: boolean): number {
  return isCompleting ? pointValue : -pointValue;
}

/**
 * Returns level tier based on total points accumulated.
 */
export function getPlayerLevel(totalPoints: number): PlayerLevel {
  if (totalPoints >= 10000) {
    return { level: 10, title: 'Legendary', minPoints: 10000, color: '#f59e0b' };
  }
  if (totalPoints >= 7500) {
    return { level: 9, title: 'Master', minPoints: 7500, color: '#a855f7' };
  }
  if (totalPoints >= 5000) {
    return { level: 8, title: 'Expert', minPoints: 5000, color: '#8b5cf6' };
  }
  if (totalPoints >= 3500) {
    return { level: 7, title: 'Veteran', minPoints: 3500, color: '#3b82f6' };
  }
  if (totalPoints >= 2000) {
    return { level: 6, title: 'Skilled', minPoints: 2000, color: '#06b6d4' };
  }
  if (totalPoints >= 1200) {
    return { level: 5, title: 'Adept', minPoints: 1200, color: '#14b8a6' };
  }
  if (totalPoints >= 700) {
    return { level: 4, title: 'Apprentice', minPoints: 700, color: '#22c55e' };
  }
  if (totalPoints >= 300) {
    return { level: 3, title: 'Initiate', minPoints: 300, color: '#84cc16' };
  }
  if (totalPoints >= 100) {
    return { level: 2, title: 'Newcomer', minPoints: 100, color: '#eab308' };
  }
  return { level: 1, title: 'Beginner', minPoints: 0, color: '#9ca3af' };
}

export interface PlayerLevel {
  level: number;
  title: string;
  minPoints: number;
  color: string;
}

/**
 * Calculates progress percentage toward the next level.
 */
export function getLevelProgress(totalPoints: number): number {
  const currentLevel = getPlayerLevel(totalPoints);
  const thresholds = [0, 100, 300, 700, 1200, 2000, 3500, 5000, 7500, 10000];
  const currentIdx = thresholds.indexOf(currentLevel.minPoints);

  if (currentIdx === -1 || currentIdx >= thresholds.length - 1) {
    return 100; // Max level
  }

  const currentMin = thresholds[currentIdx] ?? 0;
  const nextMin = thresholds[currentIdx + 1] ?? currentMin;
  const range = nextMin - currentMin;

  if (range === 0) {
    return 100;
  }

  return Math.min(100, Math.round(((totalPoints - currentMin) / range) * 100));
}
