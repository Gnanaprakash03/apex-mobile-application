import { useApexStore } from '../store/apexStore';

// Dynamic load wrapper to prevent expo-audio native loading exceptions in restricted contexts
let expoAudioModule: any = null;
try {
  expoAudioModule = require('expo-audio');
} catch (e) {
  console.warn('[APEX Audio] expo-audio native module failed to load in this environment:', e);
}

/**
 * Triggers the satisfying completion sound beep.
 * Respects UserSettings.soundEnabled state.
 */
export async function playHabitCompletionSound(): Promise<void> {
  const settings = useApexStore.getState().settings;
  if (!settings || !settings.soundEnabled || !expoAudioModule) {
    return;
  }

  try {
    const { createAudioPlayer } = expoAudioModule;
    
    // Create local audio player instance using the static WAV asset
    const player = createAudioPlayer(require('../../assets/audio/completion.wav'));
    
    // Play the audio sound once
    player.play();

    // Release player resources from native context after 1.0 second (beep is 0.25s duration)
    setTimeout(() => {
      try {
        player.release();
      } catch (err) {
        console.warn('[APEX Audio] Failed to release audio player resources:', err);
      }
    }, 1000);
  } catch (error) {
    console.warn('[APEX Audio] Playback failed: ', error);
  }
}
