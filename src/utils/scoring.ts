import { DivisionType } from '../types/apex';
import { Habit } from '../types/habits';

/**
 * Calculates the Overall Rating (OVR) based on the ratings of the six divisions.
 * Returns a simple average rounded to the nearest integer.
 */
export function calculateOvr(divisionRatings: Record<DivisionType, number>): number {
  const ratings = Object.values(divisionRatings);
  if (ratings.length === 0) return 0;
  
  const sum = ratings.reduce((acc, score) => acc + score, 0);
  return Math.round(sum / ratings.length);
}

/**
 * Calculates the daily score normalized to a 0–100 scale based on habit weights.
 * Score = (completed weights / total scheduled weights) * 100.
 * If no habits are scheduled, returns 100 as baseline.
 */
export function calculateDailyScore(completedWeight: number, totalWeight: number): number {
  if (totalWeight === 0) return 100;
  return Math.min(100, Math.max(0, Math.round((completedWeight / totalWeight) * 100)));
}

/**
 * Accumulates division point contributions from an array of completed habits.
 */
export function calculateDailyDivisionPoints(completedHabits: Habit[]): Record<DivisionType, number> {
  const points: Record<DivisionType, number> = {
    Physical: 0,
    Social: 0,
    Discipline: 0,
    Mental: 0,
    Intellect: 0,
    Ambition: 0,
  };

  completedHabits.forEach((habit) => {
    Object.entries(habit.pointContributions).forEach(([key, val]) => {
      const div = key as DivisionType;
      points[div] += val;
    });
  });

  return points;
}
