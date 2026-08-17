import { getDatabase } from '../database';
import { UserProfile } from '../../types/apex';
import { ProfileRow } from '../../types/database';

/**
 * Persists the user profile metrics to SQLite.
 */
export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await getDatabase();
  const ratingsStr = JSON.stringify(profile.divisionRatings);
  const progressStr = JSON.stringify(profile.divisionProgress);
  
  await db.runAsync(
    `INSERT OR REPLACE INTO profile (
      id, name, level, xp, ovr, division_ratings, division_progress, streak, has_completed_evaluation, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'operator',
      profile.name,
      profile.level,
      profile.xp,
      profile.ovr,
      ratingsStr,
      progressStr,
      profile.streak,
      profile.hasCompletedEvaluation ? 1 : 0,
      new Date().toISOString()
    ]
  );
}

/**
 * Loads the user profile metrics from SQLite, or returns null if it doesn't exist.
 */
export async function loadProfile(): Promise<UserProfile | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ProfileRow>('SELECT * FROM profile WHERE id = ?', ['operator']);
  if (!row) {
    return null;
  }
  
  return {
    name: row.name,
    level: row.level,
    xp: row.xp,
    ovr: row.ovr,
    divisionRatings: JSON.parse(row.division_ratings),
    divisionProgress: JSON.parse(row.division_progress),
    streak: row.streak,
    hasCompletedEvaluation: row.has_completed_evaluation === 1,
  };
}
