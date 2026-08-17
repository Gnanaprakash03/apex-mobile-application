import { DivisionType } from '../types/apex';
import { EVOLUTION_STAGES, EvolutionStage } from '../constants/evolution';

export const POINTS_PER_RATING_UNIT = 20;

/**
 * Calculates a reversible change in division rating and progress.
 * Concept: totalPoints = rating * 20 + progress.
 * If rating > 100, rating is clamped at 100, but progress stores the overflow
 * so that subsequent subtractions (undo actions) can roll back the rating from 100 to 99 correctly.
 */
export function calculateDivisionRatingChange(
  currentRating: number,
  currentProgress: number,
  pointsDelta: number
): { rating: number; progress: number } {
  // Convert current state into cumulative points, and add the delta
  const totalPoints = currentRating * POINTS_PER_RATING_UNIT + currentProgress + pointsDelta;
  
  // Calculate rating and remainder progress
  const calculatedRating = Math.floor(totalPoints / POINTS_PER_RATING_UNIT);
  const calculatedProgress = totalPoints % POINTS_PER_RATING_UNIT;
  
  // Clamp rating between 0 and 100
  const rating = Math.max(0, Math.min(100, calculatedRating));
  
  let progress = calculatedProgress;
  if (calculatedRating > 100) {
    // Preserves points overflow beyond rating 100 in progress
    progress = totalPoints - (100 * POINTS_PER_RATING_UNIT);
  } else if (calculatedRating < 0) {
    // Clamps progress at 0 if rating drops below 0
    progress = 0;
  } else if (calculatedProgress < 0) {
    // JavaScript modulo can be negative, normalize to positive range
    progress = (calculatedProgress + POINTS_PER_RATING_UNIT) % POINTS_PER_RATING_UNIT;
  }
  
  return { rating, progress };
}

/**
 * Calculates Overall Rating (OVR) as the equal-weighted average of the six division ratings, rounded down.
 */
export function calculateOvr(divisionRatings: Record<DivisionType, number>): number {
  const ratings = Object.values(divisionRatings);
  if (ratings.length === 0) return 0;
  
  const sum = ratings.reduce((acc, score) => acc + score, 0);
  const average = sum / ratings.length;
  
  return Math.max(0, Math.min(100, Math.floor(average)));
}

/**
 * Computes level based on progression. Unlocks only when BOTH minXp and minOvr conditions are met.
 */
export function getLevelFromProgression(xp: number, ovr: number): number {
  const sortedStages = [...EVOLUTION_STAGES].sort((a, b) => a.level - b.level);
  
  let currentLevel = 1;
  for (const stage of sortedStages) {
    if (xp >= stage.minXp && ovr >= stage.minOvr) {
      currentLevel = stage.level;
    } else {
      break; // Threshold not met, do not unlock higher levels
    }
  }
  
  return currentLevel;
}

/**
 * Resolves evolution metadata based on current level.
 */
export function getEvolutionStage(level: number): EvolutionStage {
  const stage = EVOLUTION_STAGES.find((s) => s.level === level);
  return stage || EVOLUTION_STAGES[0];
}

/**
 * Mapped XP progress tracker: Returns current and target XP metrics for progress bars.
 */
export function getXpProgressForLevel(
  xp: number, 
  level: number
): { currentXp: number; nextLevelXp: number; progressPercent: number } {
  const currentStage = getEvolutionStage(level);
  const nextStage = getEvolutionStage(level + 1);
  
  if (level >= 9) {
    return {
      currentXp: xp,
      nextLevelXp: currentStage.minXp,
      progressPercent: 100,
    };
  }
  
  const xpBasis = currentStage.minXp;
  const xpTarget = nextStage.minXp;
  
  const earnedInStage = Math.max(0, xp - xpBasis);
  const totalInStage = xpTarget - xpBasis;
  const progressPercent = totalInStage > 0 ? Math.min(100, Math.round((earnedInStage / totalInStage) * 100)) : 100;
  
  return {
    currentXp: xp,
    nextLevelXp: xpTarget,
    progressPercent,
  };
}
