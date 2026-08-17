import { getDatabase } from '../database';
import { DailyRecord } from '../../types/habits';
import { DailyRecordRow } from '../../types/database';

/**
 * Persists a daily score and division points record to SQLite.
 * Uses UNIQUE primary key constraint on date.
 */
export async function saveDailyRecord(record: DailyRecord): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO daily_records (
      date, daily_score, completed_habit_ids, total_habit_ids, division_points, xp_earned
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      record.date,
      record.dailyScore,
      JSON.stringify(record.completedHabitIds),
      JSON.stringify(record.totalHabitIds),
      JSON.stringify(record.divisionPoints),
      record.xpEarned
    ]
  );
}

/**
 * Loads all historical daily records from SQLite.
 */
export async function loadDailyRecords(): Promise<Record<string, DailyRecord>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<DailyRecordRow>('SELECT * FROM daily_records');
  
  const records: Record<string, DailyRecord> = {};
  rows.forEach((row: DailyRecordRow) => {
    records[row.date] = {
      date: row.date,
      dailyScore: row.daily_score,
      completedHabitIds: JSON.parse(row.completed_habit_ids),
      totalHabitIds: JSON.parse(row.total_habit_ids),
      divisionPoints: JSON.parse(row.division_points),
      xpEarned: row.xp_earned
    };
  });
  return records;
}
