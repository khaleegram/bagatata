import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface Db {
  query<T = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
  exec(text: string): Promise<void>;
}

const globalForDb = globalThis as unknown as { __bagatataDb?: Promise<Db> };

export function dbIsConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

/** One connection pool per server instance, created lazily. */
export function getDb(): Promise<Db> {
  if (!globalForDb.__bagatataDb) {
    globalForDb.__bagatataDb = open().catch((error) => {
      globalForDb.__bagatataDb = undefined; // allow a retry on the next request
      throw error;
    });
  }
  return globalForDb.__bagatataDb;
}

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  let db: Db;
  if (url === "pglite://memory" && process.env.NODE_ENV !== "production") {
    // Local development and tests only: an in-memory Postgres.
    const { PGlite } = await import("@electric-sql/pglite");
    const memory = new PGlite();
    db = {
      query: async <T>(text: string, params?: unknown[]) => ({
        rows: (await memory.query<T>(text, params)).rows,
      }),
      exec: async (text) => {
        await memory.exec(text);
      },
    };
  } else {
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
    db = {
      query: async <T>(text: string, params?: unknown[]) => {
        const result = await pool.query(text, params);
        return { rows: result.rows as T[] };
      },
      exec: async (text) => {
        await pool.query(text);
      },
    };
  }
  await db.exec(schema());
  return db;
}

function schema() {
  return readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
}
