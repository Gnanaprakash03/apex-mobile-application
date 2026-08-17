import { create } from 'zustand';
import { ApexState, UserProfile, DivisionType, UserSettings } from '../types/apex';
import { Habit, DailyRecord } from '../types/habits';
import { DEFAULT_HABITS } from '../constants/defaultHabits';
import { calculateDailyScore, calculateDailyDivisionPoints } from '../utils/scoring';
import { isHabitScheduledForDate, getPreviousScheduledDateStr, getTodayDateString } from '../utils/dates';
import { 
  calculateDivisionRatingChange, 
  calculateOvr as calcOvr, 
  getLevelFromProgression 
} from '../utils/progression';

// DB & Repositories
import { getDatabase, resetDatabase } from '../db/database';
import { runMigrations } from '../db/migrations';
import { saveProfile, loadProfile } from '../db/repositories/profileRepository';
import { saveHabit, loadHabits, saveCompletion, deleteCompletion, loadCompletions } from '../db/repositories/habitRepository';
import { saveDailyRecord, loadDailyRecords } from '../db/repositories/dailyRecordRepository';
import { saveSetting, loadSettings } from '../db/repositories/settingsRepository';

// Notifications Service
import {
  scheduleMorningReminder,
  cancelMorningReminder,
  scheduleDailySummary,
  cancelDailySummary,
  scheduleHabitReminder,
  cancelHabitReminder,
  cancelAllNotifications
} from '../services/notificationService';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Disciplined',
  level: 1,
  xp: 0,
  ovr: 10,
  divisionRatings: {
    Physical: 10,
    Social: 10,
    Discipline: 10,
    Mental: 10,
    Intellect: 10,
    Ambition: 10,
  },
  divisionProgress: {
    Physical: 0,
    Social: 0,
    Discipline: 0,
    Mental: 0,
    Intellect: 0,
    Ambition: 0,
  },
  streak: 0,
  hasCompletedEvaluation: false,
};

const DEFAULT_SETTINGS: UserSettings = {
  selectedTheme: 'default',
  soundEnabled: true,
  hapticsEnabled: true,
  notificationsEnabled: false,
  morningReminderEnabled: false,
  morningReminderTime: '08:00',
  habitRemindersEnabled: false,
  streakWarningsEnabled: false,
  dailySummaryEnabled: false,
  dailySummaryTime: '21:00',
};

// Helper: Recalculates a DailyRecord for a specific date
function recalculateRecord(dateStr: string, habits: Habit[], completedIds: string[]): DailyRecord {
  const scheduledHabits = habits.filter(
    (h) => h.active && isHabitScheduledForDate(h.schedule, dateStr)
  );
  
  const scheduledIds = scheduledHabits.map((h) => h.id);
  const completedScheduled = scheduledHabits.filter((h) => completedIds.includes(h.id));
  const completedScheduledIds = completedScheduled.map((h) => h.id);
  
  const totalWeight = scheduledHabits.reduce((sum, h) => sum + h.weight, 0);
  const completedWeight = completedScheduled.reduce((sum, h) => sum + h.weight, 0);
  
  const dailyScore = calculateDailyScore(completedWeight, totalWeight);
  const divisionPoints = calculateDailyDivisionPoints(completedScheduled);
  
  return {
    date: dateStr,
    dailyScore,
    completedHabitIds: completedScheduledIds,
    totalHabitIds: scheduledIds,
    divisionPoints,
    xpEarned: dailyScore,
  };
}

// Helper: Recursively calculates the current streak of a habit ending at a specific date
function calculateStreakFromHistory(
  habit: Habit,
  dailyRecords: Record<string, DailyRecord>,
  endDateStr: string
): number {
  let streak = 0;
  let checkDateStr = endDateStr;
  
  while (checkDateStr) {
    const record = dailyRecords[checkDateStr];
    if (record && record.completedHabitIds.includes(habit.id)) {
      streak++;
      checkDateStr = getPreviousScheduledDateStr(habit.schedule, checkDateStr);
    } else {
      break;
    }
  }
  
  return streak;
}

export const useApexStore = create<ApexState>((set, get) => ({
  profile: DEFAULT_PROFILE,
  habits: [],
  dailyRecords: {},
  settings: DEFAULT_SETTINGS,
  isHydrated: false,
  hydrationError: null,

  // Init Store Action (Opening DB, Running Migrations, Seeding Defaults, Loading Records)
  initStore: async () => {
    try {
      console.log('[APEX Store] Hydrating data...');
      const db = await getDatabase();
      await runMigrations(db);

      // Load Profile
      let profile = await loadProfile();
      
      // First boot check - seed defaults
      if (!profile) {
        console.log('[APEX Store] Seeding default dataset...');
        for (const habit of DEFAULT_HABITS) {
          await saveHabit(habit);
        }
        await saveProfile(DEFAULT_PROFILE);
        profile = { ...DEFAULT_PROFILE };
      }

      // Load Settings
      const rawSettings = await loadSettings();
      const settings = { ...DEFAULT_SETTINGS };
      
      // De-serialize settings values correctly
      Object.keys(DEFAULT_SETTINGS).forEach((key) => {
        const settingKey = key as keyof UserSettings;
        if (rawSettings[settingKey] !== undefined) {
          try {
            (settings as any)[settingKey] = JSON.parse(rawSettings[settingKey]);
          } catch {
            (settings as any)[settingKey] = rawSettings[settingKey];
          }
        }
      });

      // Load Habits
      const loadedHabits = await loadHabits();

      // Load Historical Daily Records
      const loadedRecords = await loadDailyRecords();

      // Load Completions and sync in memory (for streak verification)
      const completionsList = await loadCompletions();
      
      completionsList.forEach((c) => {
        if (!loadedRecords[c.date]) {
          loadedRecords[c.date] = {
            date: c.date,
            dailyScore: 0,
            completedHabitIds: [],
            totalHabitIds: [],
            divisionPoints: { Physical: 0, Social: 0, Discipline: 0, Mental: 0, Intellect: 0, Ambition: 0 },
            xpEarned: 0,
          };
        }
        if (!loadedRecords[c.date].completedHabitIds.includes(c.habitId)) {
          loadedRecords[c.date].completedHabitIds.push(c.habitId);
        }
      });

      // Update state
      set({
        profile,
        habits: loadedHabits.filter(h => h.active),
        dailyRecords: loadedRecords,
        settings,
        isHydrated: true,
        hydrationError: null
      });

      // Reschedule reminders based on loaded state if enabled
      if (settings.notificationsEnabled) {
        if (settings.morningReminderEnabled) {
          scheduleMorningReminder(settings.morningReminderTime);
        }
        if (settings.dailySummaryEnabled) {
          const todayStr = getTodayDateString();
          const todayScore = loadedRecords[todayStr]?.dailyScore || 0;
          scheduleDailySummary(settings.dailySummaryTime, todayScore);
        }
        if (settings.habitRemindersEnabled) {
          for (const h of loadedHabits.filter(h => h.active)) {
            if (h.reminderTime) {
              scheduleHabitReminder(h.id, h.name, h.reminderTime, h.schedule);
            }
          }
        }
      }

      console.log('[APEX Store] Hydration successfully completed.');
    } catch (err: any) {
      console.error('[APEX Store] Hydration failure: ', err);
      set({
        hydrationError: err.message || String(err),
        isHydrated: false
      });
    }
  },

  // Factory Reset Database Action
  resetStore: async () => {
    try {
      console.log('[APEX Store] Executing factory reset...');
      await resetDatabase();
      await cancelAllNotifications();
      
      // Re-seed default habits and profile
      for (const habit of DEFAULT_HABITS) {
        await saveHabit(habit);
      }
      await saveProfile(DEFAULT_PROFILE);

      set({
        profile: { ...DEFAULT_PROFILE },
        habits: [...DEFAULT_HABITS],
        dailyRecords: {},
        settings: { ...DEFAULT_SETTINGS },
        isHydrated: true,
        hydrationError: null
      });
      console.log('[APEX Store] Factory reset complete.');
    } catch (err: any) {
      console.error('[APEX Store] Reset failed: ', err);
      set({ hydrationError: err.message || String(err) });
    }
  },

  updateProfile: (profileUpdates) =>
    set((state) => {
      const updatedProfile = { ...state.profile, ...profileUpdates };
      saveProfile(updatedProfile).catch((err) => console.error('Failed to save profile: ', err));
      return { profile: updatedProfile };
    }),

  updateSettings: (settingsUpdates) =>
    set((state) => {
      const updatedSettings = { ...state.settings, ...settingsUpdates };
      
      // Async SQLite persist writes
      Object.entries(settingsUpdates).forEach(([key, val]) => {
        saveSetting(key, JSON.stringify(val)).catch(err => 
          console.error(`Failed to save settings key ${key}: `, err)
        );
      });

      // Synchronize Android push alerts
      if (updatedSettings.notificationsEnabled) {
        // Morning Reminder Sync
        if (settingsUpdates.morningReminderEnabled !== undefined || settingsUpdates.morningReminderTime !== undefined) {
          if (updatedSettings.morningReminderEnabled) {
            scheduleMorningReminder(updatedSettings.morningReminderTime);
          } else {
            cancelMorningReminder();
          }
        }

        // Daily Summary Sync
        if (settingsUpdates.dailySummaryEnabled !== undefined || settingsUpdates.dailySummaryTime !== undefined) {
          if (updatedSettings.dailySummaryEnabled) {
            const todayStr = getTodayDateString();
            const todayScore = state.dailyRecords[todayStr]?.dailyScore || 0;
            scheduleDailySummary(updatedSettings.dailySummaryTime, todayScore);
          } else {
            cancelDailySummary();
          }
        }

        // Habits Reminders Sync
        if (settingsUpdates.habitRemindersEnabled !== undefined) {
          if (updatedSettings.habitRemindersEnabled) {
            state.habits.forEach((h) => {
              if (h.reminderTime) {
                scheduleHabitReminder(h.id, h.name, h.reminderTime, h.schedule);
              }
            });
          } else {
            state.habits.forEach((h) => cancelHabitReminder(h.id));
          }
        }
      } else {
        // If master switch disabled, clear all alerts
        cancelAllNotifications();
      }

      return { settings: updatedSettings };
    }),

  completeEvaluation: (ratings) =>
    set((state) => {
      const ovr = calcOvr(ratings);
      const updatedProfile = {
        ...state.profile,
        divisionRatings: ratings,
        divisionProgress: {
          Physical: 0,
          Social: 0,
          Discipline: 0,
          Mental: 0,
          Intellect: 0,
          Ambition: 0,
        },
        ovr,
        hasCompletedEvaluation: true,
        level: 1,
        xp: 0,
      };

      saveProfile(updatedProfile).catch((err) => console.error('Failed to save profile on evaluation: ', err));
      return { profile: updatedProfile };
    }),

  // Add Habit Action
  addHabit: (habitData) =>
    set((state) => {
      const newHabit: Habit = {
        ...habitData,
        id: Math.random().toString(36).substring(2, 9),
        active: true,
        currentStreak: 0,
        longestStreak: 0,
      };
      
      const updatedHabits = [...state.habits, newHabit];
      const todayStr = getTodayDateString();
      
      const currentCompleted = state.dailyRecords[todayStr]?.completedHabitIds || [];
      const updatedTodayRecord = recalculateRecord(todayStr, updatedHabits, currentCompleted);
      
      // Persist to database
      saveHabit(newHabit).catch(err => console.error('Failed to save habit: ', err));
      saveDailyRecord(updatedTodayRecord).catch(err => console.error('Failed to save record: ', err));

      // Schedule reminder if configured and master switches are on
      if (state.settings.notificationsEnabled && state.settings.habitRemindersEnabled && newHabit.reminderTime) {
        scheduleHabitReminder(newHabit.id, newHabit.name, newHabit.reminderTime, newHabit.schedule);
      }

      return {
        habits: updatedHabits,
        dailyRecords: {
          ...state.dailyRecords,
          [todayStr]: updatedTodayRecord,
        },
      };
    }),

  // Update Habit Action
  updateHabit: (id, updates) =>
    set((state) => {
      const updatedHabits = state.habits.map((h) =>
        h.id === id ? { ...h, ...updates } : h
      );
      
      const todayStr = getTodayDateString();
      const currentCompleted = state.dailyRecords[todayStr]?.completedHabitIds || [];
      const updatedTodayRecord = recalculateRecord(todayStr, updatedHabits, currentCompleted);
      
      // Persist to SQLite
      const updatedHabit = updatedHabits.find(h => h.id === id);
      if (updatedHabit) {
        saveHabit(updatedHabit).catch(err => console.error('Failed to update habit: ', err));
        
        // Update reminder if enabled
        if (state.settings.notificationsEnabled && state.settings.habitRemindersEnabled) {
          if (updatedHabit.reminderTime) {
            scheduleHabitReminder(updatedHabit.id, updatedHabit.name, updatedHabit.reminderTime, updatedHabit.schedule);
          } else {
            cancelHabitReminder(updatedHabit.id);
          }
        }
      }
      saveDailyRecord(updatedTodayRecord).catch(err => console.error('Failed to save record: ', err));

      return {
        habits: updatedHabits,
        dailyRecords: {
          ...state.dailyRecords,
          [todayStr]: updatedTodayRecord,
        },
      };
    }),

  // Remove Habit Action (Soft delete: deactivates habit)
  removeHabit: (id) =>
    set((state) => {
      const updatedHabits = state.habits.map((h) =>
        h.id === id ? { ...h, active: false } : h
      );
      
      const todayStr = getTodayDateString();
      const currentCompleted = (state.dailyRecords[todayStr]?.completedHabitIds || []).filter(
        (cid) => cid !== id
      );
      const updatedTodayRecord = recalculateRecord(todayStr, updatedHabits, currentCompleted);
      
      // Persist soft-delete deactivation to SQLite
      const deactivatedHabit = updatedHabits.find(h => h.id === id);
      if (deactivatedHabit) {
        saveHabit(deactivatedHabit).catch(err => console.error('Failed to deactivate habit: ', err));
      }
      deleteCompletion(id, todayStr).catch(err => console.error('Failed to remove completion log: ', err));
      saveDailyRecord(updatedTodayRecord).catch(err => console.error('Failed to save record: ', err));

      // Cancel reminder
      cancelHabitReminder(id);

      return {
        habits: updatedHabits,
        dailyRecords: {
          ...state.dailyRecords,
          [todayStr]: updatedTodayRecord,
        },
      };
    }),

  // Complete Habit Action (persists completion event and progression)
  completeHabit: (id, dateStr) =>
    set((state) => {
      const record = state.dailyRecords[dateStr] || {
        date: dateStr,
        dailyScore: 0,
        completedHabitIds: [],
        totalHabitIds: [],
        divisionPoints: { Physical: 0, Social: 0, Discipline: 0, Mental: 0, Intellect: 0, Ambition: 0 },
        xpEarned: 0,
      };
      
      if (record.completedHabitIds.includes(id)) {
        return {};
      }
      
      const newCompleted = [...record.completedHabitIds, id];
      const recalculated = recalculateRecord(dateStr, state.habits, newCompleted);
      const newRecords = {
        ...state.dailyRecords,
        [dateStr]: recalculated,
      };

      const deltaXp = recalculated.dailyScore - record.dailyScore;
      const newXp = Math.max(0, state.profile.xp + deltaXp);

      const habit = state.habits.find((h) => h.id === id);
      const newDivisionRatings = { ...state.profile.divisionRatings };
      const newDivisionProgress = { ...state.profile.divisionProgress };

      if (habit) {
        Object.entries(habit.pointContributions).forEach(([key, points]) => {
          const div = key as DivisionType;
          if (points > 0) {
            const { rating, progress } = calculateDivisionRatingChange(
              newDivisionRatings[div],
              newDivisionProgress[div],
              points
            );
            newDivisionRatings[div] = rating;
            newDivisionProgress[div] = progress;
          }
        });
      }

      const newOvr = calcOvr(newDivisionRatings);
      const newLevel = getLevelFromProgression(newXp, newOvr);
      
      const updatedHabits = state.habits.map((h) => {
        if (h.id !== id) return h;
        const currentStreak = calculateStreakFromHistory(h, newRecords, dateStr);
        const longestStreak = Math.max(currentStreak, h.longestStreak);
        return {
          ...h,
          currentStreak,
          longestStreak,
        };
      });

      const updatedProfile = {
        ...state.profile,
        divisionRatings: newDivisionRatings,
        divisionProgress: newDivisionProgress,
        xp: newXp,
        ovr: newOvr,
        level: newLevel,
      };

      // Async DB Persistence Writes
      saveCompletion(id, dateStr, new Date().toISOString(), habit?.pointContributions || {}).catch(err => 
        console.error('Failed to log completion: ', err)
      );
      saveDailyRecord(recalculated).catch(err => console.error('Failed to save record: ', err));
      saveProfile(updatedProfile).catch(err => console.error('Failed to save profile updates: ', err));
      
      const completedHabit = updatedHabits.find(h => h.id === id);
      if (completedHabit) {
        saveHabit(completedHabit).catch(err => console.error('Failed to save habit streak: ', err));
      }

      // Sync Daily Summary notification target score
      if (state.settings.notificationsEnabled && state.settings.dailySummaryEnabled && dateStr === getTodayDateString()) {
        scheduleDailySummary(state.settings.dailySummaryTime, recalculated.dailyScore);
      }

      return {
        dailyRecords: newRecords,
        habits: updatedHabits,
        profile: updatedProfile,
      };
    }),

  // Undo Habit Completion Action (removes completion event and rolls back progression)
  undoHabitCompletion: (id, dateStr) =>
    set((state) => {
      const record = state.dailyRecords[dateStr];
      if (!record || !record.completedHabitIds.includes(id)) {
        return {};
      }
      
      const newCompleted = record.completedHabitIds.filter((cid) => cid !== id);
      const recalculated = recalculateRecord(dateStr, state.habits, newCompleted);
      const newRecords = {
        ...state.dailyRecords,
        [dateStr]: recalculated,
      };

      const deltaXp = recalculated.dailyScore - record.dailyScore;
      const newXp = Math.max(0, state.profile.xp + deltaXp);

      const habit = state.habits.find((h) => h.id === id);
      const newDivisionRatings = { ...state.profile.divisionRatings };
      const newDivisionProgress = { ...state.profile.divisionProgress };

      if (habit) {
        Object.entries(habit.pointContributions).forEach(([key, points]) => {
          const div = key as DivisionType;
          if (points > 0) {
            const { rating, progress } = calculateDivisionRatingChange(
              newDivisionRatings[div],
              newDivisionProgress[div],
              -points
            );
            newDivisionRatings[div] = rating;
            newDivisionProgress[div] = progress;
          }
        });
      }

      const newOvr = calcOvr(newDivisionRatings);
      const newLevel = getLevelFromProgression(newXp, newOvr);

      const updatedHabits = state.habits.map((h) => {
        if (h.id !== id) return h;
        const prevScheduled = getPreviousScheduledDateStr(h.schedule, dateStr);
        const currentStreak = prevScheduled ? calculateStreakFromHistory(h, newRecords, prevScheduled) : 0;
        return {
          ...h,
          currentStreak,
        };
      });

      const updatedProfile = {
        ...state.profile,
        divisionRatings: newDivisionRatings,
        divisionProgress: newDivisionProgress,
        xp: newXp,
        ovr: newOvr,
        level: newLevel,
      };

      // Async DB Persistence Reversals
      deleteCompletion(id, dateStr).catch(err => console.error('Failed to delete completion: ', err));
      saveDailyRecord(recalculated).catch(err => console.error('Failed to save record: ', err));
      saveProfile(updatedProfile).catch(err => console.error('Failed to save profile updates: ', err));
      
      const undoneHabit = updatedHabits.find(h => h.id === id);
      if (undoneHabit) {
        saveHabit(undoneHabit).catch(err => console.error('Failed to save habit streak: ', err));
      }

      // Sync Daily Summary notification target score
      if (state.settings.notificationsEnabled && state.settings.dailySummaryEnabled && dateStr === getTodayDateString()) {
        scheduleDailySummary(state.settings.dailySummaryTime, recalculated.dailyScore);
      }

      return {
        dailyRecords: newRecords,
        habits: updatedHabits,
        profile: updatedProfile,
      };
    }),
}));
