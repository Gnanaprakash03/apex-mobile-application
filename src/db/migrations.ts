import { SQLiteDatabase } from 'expo-sqlite';

/**
 * Executes SQLite schema setup and incremental version migrations.
 */
export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  // Ensure schema tracker exists
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_info (
      version INTEGER PRIMARY KEY
    );
  `);

  // Retrieve current migrations version
  const row = await db.getFirstAsync<{ version: number }>('SELECT version FROM schema_info');
  const currentVersion = row ? row.version : 0;

  console.log(`[APEX DB] Schema current version: ${currentVersion}`);

  // Migration 1: Initial schema design
  if (currentVersion < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS profile (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        level INTEGER NOT NULL,
        xp INTEGER NOT NULL,
        ovr INTEGER NOT NULL,
        division_ratings TEXT NOT NULL,
        division_progress TEXT NOT NULL,
        streak INTEGER NOT NULL,
        has_completed_evaluation INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        active INTEGER NOT NULL,
        point_contributions TEXT NOT NULL,
        completion_type TEXT NOT NULL,
        target_value INTEGER,
        unit TEXT,
        schedule TEXT NOT NULL,
        current_streak INTEGER NOT NULL,
        longest_streak INTEGER NOT NULL,
        weight INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS daily_records (
        date TEXT PRIMARY KEY,
        daily_score INTEGER NOT NULL,
        completed_habit_ids TEXT NOT NULL,
        total_habit_ids TEXT NOT NULL,
        division_points TEXT NOT NULL,
        xp_earned INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS habit_completions (
        habit_id TEXT NOT NULL,
        date TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        value REAL,
        points_generated TEXT NOT NULL,
        PRIMARY KEY (habit_id, date)
      );

      INSERT OR REPLACE INTO schema_info (version) VALUES (1);
    `);
    console.log('[APEX DB] Migration 1 successfully deployed.');
  }

  // Future migration stubs:
  // if (currentVersion < 2) { ... }
}
