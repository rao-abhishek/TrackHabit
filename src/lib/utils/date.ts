// ============================================================================
// Date Utilities — Timezone-Proof Local Date Operations
// ============================================================================
// All date strings in this application are YYYY-MM-DD local dates.
// We never use UTC conversion for user-facing dates to prevent
// timezone offset bugs (e.g., 11:45 PM local rolling to next day in UTC).

/**
 * Returns today's date as a YYYY-MM-DD string in the user's local timezone.
 */
export function getLocalToday(): string {
  const now = new Date();
  return formatLocalDate(now);
}

/**
 * Formats a Date object as YYYY-MM-DD using local timezone components.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a Date object set to midnight local time.
 * Splitting manually avoids the Date constructor's UTC parsing of date-only strings.
 */
export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('-');
  const year = parseInt(parts[0] ?? '0', 10);
  const month = parseInt(parts[1] ?? '0', 10) - 1;
  const day = parseInt(parts[2] ?? '0', 10);
  return new Date(year, month, day);
}

/**
 * Returns the YYYY-MM-DD string for N days ago from today (local timezone).
 */
export function getDaysAgo(daysBack: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysBack);
  return formatLocalDate(date);
}

/**
 * Returns an array of YYYY-MM-DD date strings covering the last N days (inclusive of today).
 * The array is ordered from oldest to newest.
 */
export function getDateRange(days: number): string[] {
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    dates.push(getDaysAgo(i));
  }
  return dates;
}

/**
 * Returns the day-of-week index (0=Sunday, 6=Saturday) for a YYYY-MM-DD string.
 */
export function getDayOfWeek(dateStr: string): number {
  return parseLocalDate(dateStr).getDay();
}

/**
 * Returns the abbreviated month name for a YYYY-MM-DD string.
 */
export function getMonthLabel(dateStr: string): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIndex = parseLocalDate(dateStr).getMonth();
  return months[monthIndex] ?? '';
}

/**
 * Formats a YYYY-MM-DD string into a human-readable date.
 * Example: "Jul 11, 2026"
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Calculates the number of days between two YYYY-MM-DD date strings.
 * Returns a positive number if dateA is before dateB.
 */
export function daysBetween(dateA: string, dateB: string): number {
  const a = parseLocalDate(dateA);
  const b = parseLocalDate(dateB);
  const diffMs = b.getTime() - a.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Adds N days to a YYYY-MM-DD string and returns the resulting date string.
 */
export function addDays(dateStr: string, days: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatLocalDate(date);
}
