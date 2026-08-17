import { getDatabase } from '../database';
import { Habit } from '../../types/habits';
import { HabitRow } from '../../types/database';

/**
 * Persists a habit's configurations and streaks to SQLite.
 */
export async function saveHabit(habit: Habit): Promise<void> {
  const db = await getDatabase();
  const pointContributionsStr = JSON.stringify(habit.pointContributions);
  const scheduleStr = JSON.stringify(habit.schedule);
  
  await db.runAsync(
    `INSERT OR REPLACE INTO habits (
      id, name, description, category, active, point_contributions, completion_type, target_value, unit, schedule, current_streak, longest_streak, weight, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      habit.id,
      habit.name,
      habit.description,
      habit.category,
      habit.active ? 1 : 0,
      pointContributionsStr,
      habit.completionType,
      habit.targetValue ?? null,
      habit.unit ?? null,
      scheduleStr,
      habit.currentStreak,
      habit.longestStreak,
      habit.weight,
      new Date().toISOString(),
      new Date().toISOString()
    ]
  );
}

/**
 * Loads all habits from SQLite.
 */
export async function loadHabits(): Promise<Habit[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<HabitRow>('SELECT * FROM habits');
  
  return rows.map((row: HabitRow) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category as any,
    active: row.active === 1,
    pointContributions: JSON.parse(row.point_contributions),
    completionType: row.completion_type as any,
    targetValue: row.target_value,
    unit: row.unit,
    schedule: JSON.parse(row.schedule),
    currentStreak: row.current_streak,
    longest_streak: row.longest_streak,
    longestStreak: row.longest_streak,
    weight: row.weight,
  }));
}

/**
 * Persists a single habit completion event to the database completions ledger.
 * Double-completes are guarded by SQL UNIQUE primary key (habit_id, date).
 */
export async function saveCompletion(
  habitId: string, 
  date: string, 
  completedAt: string, 
  pointsGenerated: any
): Promise<void> {
  const db = await getDatabase();
  const pointsStr = JSON.stringify(pointsGenerated);
  await db.runAsync(
    `INSERT OR REPLACE INTO habit_completions (
      habit_id, date, completed_at, points_generated
    ) VALUES (?, ?, ?, ?)`,
    [habitId, date, completedAt, pointsStr]
  );
}

/**
 * Deletes a habit completion event from SQLite.
 */
export async function deleteCompletion(habitId: string, date: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'DELETE FROM habit_completions WHERE habit_id = ? AND date = ?',
    [habitId, date]
  );
}

/**
 * Loads all logged completion history events from SQLite.
 */
export async function loadCompletions(): Promise<{ habitId: string; date: string }[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ habit_id: string; date: string }>(
    'SELECT habit_id, date FROM habit_completions'
  );
  return rows.map((row: { habit_id: string; date: string }) => ({
    habitId: row.habit_id,
    date: row.date,
  }));
}
