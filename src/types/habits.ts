import { DivisionType } from './apex';

export type CompletionType = 'boolean' | 'quantity' | 'duration';

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: DivisionType; // Primary division association
  active: boolean;
  pointContributions: Record<DivisionType, number>; // Points added to divisions on completion
  completionType: CompletionType;
  targetValue?: number; // Target quantity or duration (in seconds)
  unit?: string;        // Metric units, e.g. "mins", "ml", "reps"
  schedule: string[];   // Scheduled days, e.g., ["Mon", "Wed", "Fri"] or ["daily"]
  reminderTime?: string; // Format "HH:MM" (placeholder)
  currentStreak: number;
  longestStreak: number;
  weight: number;       // Configurable weight for daily score calibration
}

export interface DailyRecord {
  date: string; // Key in format YYYY-MM-DD
  dailyScore: number; // 0 to 100 normalized
  completedHabitIds: string[];
  totalHabitIds: string[]; // Active habits scheduled for this day
  divisionPoints: Record<DivisionType, number>; // Total points earned per division today
  xpEarned: number; // XP gained (matches dailyScore)
}
