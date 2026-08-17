import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Detect if we are running in Expo Go (unsupported push environment)
const isExpoGo = Constants.appOwnership === 'expo';

/**
 * Safely resolves the expo-notifications module at runtime.
 * Returns null in Expo Go or when the module fails to load.
 */
function getNotificationsModule() {
  if (isExpoGo) {
    return null;
  }
  try {
    return require('expo-notifications');
  } catch (e) {
    console.warn('[APEX Notifications] Failed to load expo-notifications module:', e);
    return null;
  }
}

const Notifications = getNotificationsModule();

// Configure foreground handlers only when notifications are native-supported
if (Notifications) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      } as any),
    });
  } catch (e) {
    console.warn('[APEX Notifications] Failed to initialize notification handler: ', e);
  }
}

const WEEKDAYS_MAP: Record<string, number> = {
  Sun: 1, Mon: 2, Tue: 3, Wed: 4, Thu: 5, Fri: 6, Sat: 7
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Requests notification permissions. Returns true if granted.
 * Gracefully stubbed in Expo Go.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!Notifications) {
    console.log('[APEX Notifications] Permission stubbed in Expo Go.');
    return true; // Return true to keep settings toggling active in development
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('apex-dossier', {
        name: 'APEX Notifications',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#C5A059',
      });
    }

    return finalStatus === 'granted';
  } catch (error) {
    console.error('[APEX Notifications] Failed to request permissions: ', error);
    return false;
  }
}

/**
 * Schedules the morning briefing reminder.
 */
export async function scheduleMorningReminder(timeStr: string): Promise<void> {
  if (!Notifications) {
    console.log(`[APEX Notifications] Morning reminder stubbed in Expo Go for ${timeStr}`);
    return;
  }

  await cancelMorningReminder();
  
  const [hourStr, minStr] = timeStr.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minStr, 10);

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: 'morning_reminder',
      content: {
        title: 'YOUR DAY STARTS NOW.',
        body: 'Establish control over your day. Execute protocols early.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      } as any,
    });
    console.log(`[APEX Notifications] Morning reminder scheduled at ${timeStr}`);
  } catch (error) {
    console.error('Failed to schedule morning reminder: ', error);
  }
}

export async function cancelMorningReminder(): Promise<void> {
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync('morning_reminder');
  } catch (error) {
    console.warn('Failed to cancel morning reminder: ', error);
  }
}

/**
 * Schedules the daily summary statistics briefing.
 */
export async function scheduleDailySummary(timeStr: string, currentScore: number): Promise<void> {
  if (!Notifications) {
    console.log(`[APEX Notifications] Daily summary stubbed in Expo Go for ${timeStr} (${currentScore}%)`);
    return;
  }

  await cancelDailySummary();

  const [hourStr, minStr] = timeStr.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minStr, 10);

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: 'daily_summary',
      content: {
        title: 'DAILY SUMMARY BRIEFING',
        body: `${currentScore}% COMPLETED TODAY. Maintain momentum toward APEX.`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      } as any,
    });
    console.log(`[APEX Notifications] Daily summary scheduled at ${timeStr}`);
  } catch (error) {
    console.error('Failed to schedule daily summary: ', error);
  }
}

export async function cancelDailySummary(): Promise<void> {
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync('daily_summary');
  } catch (error) {
    console.warn('Failed to cancel daily summary: ', error);
  }
}

/**
 * Schedules reminders for a specific habit protocol.
 */
export async function scheduleHabitReminder(
  habitId: string,
  name: string,
  timeStr: string,
  schedule: string[]
): Promise<void> {
  if (!Notifications) {
    console.log(`[APEX Notifications] Habit reminder for ${name} stubbed in Expo Go`);
    return;
  }

  // Clear any existing reminders for this habit to prevent duplicates
  await cancelHabitReminder(habitId);

  const [hourStr, minStr] = timeStr.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minStr, 10);

  try {
    if (schedule.includes('daily')) {
      await Notifications.scheduleNotificationAsync({
        identifier: `habit_${habitId}_daily`,
        content: {
          title: `${name.toUpperCase()} PROTOCOL`,
          body: 'Friction is waiting. Complete this mission now.',
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        } as any,
      });
    } else {
      // Schedule individual weekly notifications for selected weekdays
      for (const day of schedule) {
        const weekday = WEEKDAYS_MAP[day];
        if (weekday) {
          await Notifications.scheduleNotificationAsync({
            identifier: `habit_${habitId}_${day}`,
            content: {
              title: `${name.toUpperCase()} PROTOCOL`,
              body: 'Friction is waiting. Complete this mission now.',
              sound: true,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday,
              hour,
              minute,
            } as any,
          });
        }
      }
    }
    console.log(`[APEX Notifications] Reminders scheduled for habit ${name} at ${timeStr}`);
  } catch (error) {
    console.error(`Failed to schedule reminders for habit ${habitId}: `, error);
  }
}

/**
 * Cancels all reminders scheduled for a specific habit.
 */
export async function cancelHabitReminder(habitId: string): Promise<void> {
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(`habit_${habitId}_daily`);
    for (const day of WEEKDAYS) {
      await Notifications.cancelScheduledNotificationAsync(`habit_${habitId}_${day}`);
    }
  } catch (error) {
    console.warn(`Failed to cancel reminders for habit ${habitId}: `, error);
  }
}

/**
 * Factory wipe of all scheduled notifications.
 */
export async function cancelAllNotifications(): Promise<void> {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('[APEX Notifications] Cleared all notifications.');
  } catch (error) {
    console.error('Failed to cancel all notifications: ', error);
  }
}
