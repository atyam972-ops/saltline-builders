import { SCHEMA_STATEMENTS } from './schema';

export type SeedStatement = { sql: string; params: unknown[] };

/**
 * One SQL layer, three homes.
 *
 * 1. Cloudflare D1          — the `DB` binding (the Freebuff Sites deployment).
 * 2. libSQL / Turso         — `DATABASE_URL` (Vercel, Railway, anywhere on edge).
 * 3. A local SQLite file    — `next dev` and a plain Node host, no service needed.
 *
 * All three speak SQLite, so the queries and the seed never change.
 */
export type SqlClient = {
  label: 'd1' | 'libsql' | 'sqlite';
  all<T>(sql: string, params: unknown[]): Promise<T[]>;
  first<T>(sql: string, params: unknown[]): Promise<T | null>;
  run(sql: string, params: unknown[]): Promise<void>;
  batch(items: SeedStatement[]): Promise<void>;
};

/**
 * Loads a module by a value, not by a literal: the Worker bundle never tries to
 * resolve a Node-only package, and the module is only read when it is needed.
 */
const dynamicImport = (specifier: string) => import(/* webpackIgnore: true */ specifier) as Promise<any>;

const LIB_SQL_CLIENT = '@libsql/client/web';
const NODE_SQLITE = 'node:sqlite';
const NODE_PATH = 'node:path';
const NODE_FS = 'node:fs';

let ready: Promise<SqlClient> | null = null;

/** One client per process, with the schema and the books in place. */
export function getDb(): Promise<SqlClient> {
  if (!ready) {
    ready = open().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function open(): Promise<SqlClient> {
  const client = await connect();
  for (const statement of SCHEMA_STATEMENTS) {
    await client.run(statement, []);
  }
  // The Saltline site only needs `site_content`. The old demo ledger seed is
  // skipped so a fresh database stays small and every request stays fast.
  return client;
}

async function connect(): Promise<SqlClient> {
  const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || '';
  if (url) {
    const token = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined;
    if (url.startsWith('file:')) return openNodeSqlite(url.slice('file:'.length));
    return openLibsql(url, token);
  }

  const d1 = await openD1();
  if (d1) return d1;

  return openNodeSqlite(process.env.SQLITE_PATH || 'data/saltline.db');
}

/** Turso and any libSQL server. Pure fetch, so it runs on Vercel and Workers alike. */
async function openLibsql(url: string, authToken?: string): Promise<SqlClient> {
  const { createClient } = await dynamicImport(LIB_SQL_CLIENT);
  const client: any = createClient({ url, authToken });

  return {
    label: 'libsql',
    async all<T>(sql: string, params: unknown[]) {
      const result = await client.execute({ sql, args: params as never });
      return result.rows as unknown as T[];
    },
    async first<T>(sql: string, params: unknown[]) {
      const result = await client.execute({ sql, args: params as never });
      return (result.rows[0] as unknown as T) ?? null;
    },
    async run(sql: string, params: unknown[]) {
      await client.execute({ sql, args: params as never });
    },
    async batch(items: SeedStatement[]) {
      if (!items.length) return;
      await client.batch(
        items.map((item) => ({ sql: item.sql, args: item.params as never })),
        'write',
      );
    },
  };
}

/** Cloudflare D1. Returns null off the Workers runtime. */
async function openD1(): Promise<SqlClient | null> {
  if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL) return null;
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const context = await getCloudflareContext();
    const db = (context.env as { DB?: D1Database }).DB;
    if (!db) return null;

    return {
      label: 'd1',
      async all<T>(sql: string, params: unknown[]) {
        const result = await db.prepare(sql).bind(...params).all<T>();
        return result.results ?? [];
      },
      async first<T>(sql: string, params: unknown[]) {
        return db.prepare(sql).bind(...params).first<T>();
      },
      async run(sql: string, params: unknown[]) {
        await db.prepare(sql).bind(...params).run();
      },
      async batch(items: SeedStatement[]) {
        if (!items.length) return;
        await db.batch(items.map((item) => db.prepare(item.sql).bind(...item.params)));
      },
    };
  } catch {
    return null;
  }
}

/**
 * A plain SQLite file, through Node's built-in driver. The import is built at
 * runtime so the Worker bundle never tries to ship a Node module.
 */
async function openNodeSqlite(file: string): Promise<SqlClient> {
  const [{ DatabaseSync }, path, fs] = await Promise.all([
    dynamicImport(NODE_SQLITE),
    dynamicImport(NODE_PATH),
    dynamicImport(NODE_FS),
  ]);

  const dir = path.dirname(path.resolve(file));
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.resolve(file));
  db.exec('PRAGMA journal_mode = WAL');

  const args = (params: unknown[]) => params as never[];

  return {
    label: 'sqlite',
    async all<T>(sql: string, params: unknown[]) {
      return db.prepare(sql).all(...args(params)) as T[];
    },
    async first<T>(sql: string, params: unknown[]) {
      return (db.prepare(sql).get(...args(params)) as T) ?? null;
    },
    async run(sql: string, params: unknown[]) {
      db.prepare(sql).run(...args(params));
    },
    async batch(items: SeedStatement[]) {
      if (!items.length) return;
      db.exec('BEGIN');
      try {
        for (const item of items) db.prepare(item.sql).run(...args(item.params));
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

type D1Statement = {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
};

type D1Database = {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown[]>;
};

export async function all<T>(sql: string, ...params: unknown[]): Promise<T[]> {
  const client = await getDb();
  return client.all<T>(sql, params);
}

export async function first<T>(sql: string, ...params: unknown[]): Promise<T | null> {
  const client = await getDb();
  return client.first<T>(sql, params);
}

export async function run(sql: string, ...params: unknown[]): Promise<void> {
  const client = await getDb();
  await client.run(sql, params);
}

