import { first, run } from './db';
import { CLIFF_DEFAULT, normalizeCliff, type CliffContent } from './cliff-content';

const KEY = 'cliff';

/** Reads the saved page content. Falls back to the built-in copy on a fresh database. */
export async function loadCliff(): Promise<CliffContent> {
  try {
    const row = await first<{ value: string }>('SELECT value FROM site_content WHERE key = ?', KEY);
    if (!row) return CLIFF_DEFAULT;
    return normalizeCliff(JSON.parse(row.value));
  } catch {
    return CLIFF_DEFAULT;
  }
}

/** Writes the page content. The normalizer drops unknown keys. */
export async function saveCliff(input: unknown): Promise<CliffContent> {
  const content = normalizeCliff(input);
  await run(
    'INSERT INTO site_content (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    KEY,
    JSON.stringify(content),
  );
  return content;
}
