import { Habit, DailyRecord } from './habits';

export type DivisionType = 'Physical' | 'Social' | 'Discipline' | 'Mental' | 'Intellect' | 'Ambition';

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  ovr: number; // Overall Rating (0-99 scale)
  divisionRatings: Record<DivisionType, number>;
  divisionProgress: Record<DivisionType, number>; // Accumulated progress points (0-19) toward next rating unit
  streak: number;
  hasCompletedEvaluation: boolean;
}

export interface UserSettings {
  selectedTheme: string;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  morningReminderEnabled: boolean;
  morningReminderTime: string;
  habitRemindersEnabled: boolean;
  streakWarningsEnabled: boolean;
  dailySummaryEnabled: boolean;
  dailySummaryTime: string;
}

export interface ApexState {
  profile: UserProfile;
  habits: Habit[];
  dailyRecords: Record<string, DailyRecord>; // Maps YYYY-MM-DD -> DailyRecord
  settings: UserSettings;
  isHydrated: boolean;
  hydrationError: string | null;
  
  initStore: () => Promise<void>;
  resetStore: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => void;
  updateSettings: (settingsUpdates: Partial<UserSettings>) => void;
  completeEvaluation: (ratings: Record<DivisionType, number>) => void;
  
  // Habit Management Actions
  addHabit: (habit: Omit<Habit, 'id' | 'currentStreak' | 'longestStreak' | 'active'>) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  removeHabit: (id: string) => void; // Deactivates habit (soft delete)
  completeHabit: (id: string, dateStr: string) => void;
  undoHabitCompletion: (id: string, dateStr: string) => void;
}
