import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';

let dbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Returns a singleton connection to the persistent SQLite database.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  dbInstance = await SQLite.openDatabaseAsync('apex_local_dossier.db');
  return dbInstance;
}

/**
 * Development utility: factory resets the database by dropping all tables and re-migrating.
 */
export async function resetDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    DROP TABLE IF EXISTS schema_info;
    DROP TABLE IF EXISTS settings;
    DROP TABLE IF EXISTS profile;
    DROP TABLE IF EXISTS habits;
    DROP TABLE IF EXISTS daily_records;
    DROP TABLE IF EXISTS habit_completions;
  `);
  console.log('[APEX DB] Reset complete. Re-migrating schema...');
  await runMigrations(db);
}
