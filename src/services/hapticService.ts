import { useApexStore } from '../store/apexStore';

// Dynamic load wrapper to prevent haptics native evaluation crashes
let HapticsModule: any = null;
try {
  HapticsModule = require('expo-haptics');
} catch (e) {
  console.warn('[APEX Haptics] expo-haptics native module failed to load in this environment:', e);
}

/**
 * Triggers physical vibration feedback.
 * Respects UserSettings.hapticsEnabled state.
 */
export async function triggerHaptic(
  type: 'holdStarted' | 'completion' | 'levelUp' | 'evolution'
): Promise<void> {
  const settings = useApexStore.getState().settings;
  if (!settings || !settings.hapticsEnabled || !HapticsModule) {
    return;
  }

  try {
    const Haptics = HapticsModule;
    switch (type) {
      case 'holdStarted':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'completion':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'levelUp':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'evolution':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
    }
  } catch (error) {
    console.warn('[APEX Haptics] Haptic trigger failure: ', error);
  }
}
