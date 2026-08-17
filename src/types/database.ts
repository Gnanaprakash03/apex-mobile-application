export interface ProfileRow {
  id: string;
  name: string;
  level: number;
  xp: number;
  ovr: number;
  division_ratings: string;  // JSON serialized Record<DivisionType, number>
  division_progress: string; // JSON serialized Record<DivisionType, number>
  streak: number;
  has_completed_evaluation: number; // 0 or 1
  created_at: string;
}

export interface HabitRow {
  id: string;
  name: string;
  description: string;
  category: string;
  active: number; // 0 or 1
  point_contributions: string; // JSON serialized Record<DivisionType, number>
  completion_type: string; // 'boolean' | 'quantity' | 'duration'
  target_value?: number; // nullable
  unit?: string; // nullable
  schedule: string; // JSON serialized string[]
  current_streak: number;
  longest_streak: number;
  weight: number;
  created_at: string;
  updated_at: string;
}

export interface DailyRecordRow {
  date: string; // YYYY-MM-DD
  daily_score: number;
  completed_habit_ids: string; // JSON serialized string[]
  total_habit_ids: string; // JSON serialized string[]
  division_points: string; // JSON serialized Record<DivisionType, number>
  xp_earned: number;
}

export interface HabitCompletionRow {
  habit_id: string;
  date: string; // YYYY-MM-DD
  completed_at: string; // ISO String
  value?: number; // actual quantity/seconds completed
  points_generated: string; // JSON serialized Record<DivisionType, number>
}

export interface SettingRow {
  key: string;
  value: string;
}
