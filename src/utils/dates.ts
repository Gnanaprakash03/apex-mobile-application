/**
 * Gets the current date string formatted as YYYY-MM-DD in local time.
 */
export function getTodayDateString(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date object to a readable display format, e.g. "Friday, Aug 14".
 */
export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Checks if a habit schedule includes the day of the week for a given date.
 */
export function isHabitScheduledForDate(schedule: string[], dateStr: string): boolean {
  if (schedule.length === 0 || schedule.includes('daily')) return true;
  
  const date = new Date(dateStr);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = days[date.getDay()];
  
  return schedule.includes(dayName);
}

/**
 * Retraces back day-by-day (up to 7 days) to find the most recent previous scheduled date.
 */
export function getPreviousScheduledDateStr(schedule: string[], dateStr: string): string {
  const date = new Date(dateStr);
  
  for (let i = 1; i <= 7; i++) {
    const prev = new Date(date);
    prev.setDate(prev.getDate() - i);
    const year = prev.getFullYear();
    const month = String(prev.getMonth() + 1).padStart(2, '0');
    const day = String(prev.getDate()).padStart(2, '0');
    const prevDateStr = `${year}-${month}-${day}`;
    
    if (isHabitScheduledForDate(schedule, prevDateStr)) {
      return prevDateStr;
    }
  }
  return '';
}
