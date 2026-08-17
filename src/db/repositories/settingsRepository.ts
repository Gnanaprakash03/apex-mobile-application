import { getDatabase } from '../database';

/**
 * Persists a key-value configuration to SQLite settings table.
 */
export async function saveSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    [key, value]
  );
}

/**
 * Loads all key-value settings from SQLite.
 */
export async function loadSettings(): Promise<Record<string, string>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings'
  );
  
  const settings: Record<string, string> = {};
  rows.forEach((row: { key: string; value: string }) => {
    settings[row.key] = row.value;
  });
  return settings;
}
