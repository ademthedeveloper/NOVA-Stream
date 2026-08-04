// Database client (optional).
//
// NOVA Stream is a localStorage-backed streaming app and does NOT require a
// database to run. This module is kept lazy and non-throwing so the project
// builds and deploys cleanly on hosts (like Vercel) that have no DATABASE_URL
// configured. The pool is only created when a connection string is present.

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

type DbClient = ReturnType<typeof drizzle>;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

function createPool(): Pool | null {
  if (!databaseUrl) return null;
  return (
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({ connectionString: databaseUrl })
  );
}

const pool = createPool();

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

// `db` is null when no DATABASE_URL is configured — the app works either way.
export const db: DbClient | null = pool ? drizzle(pool) : null;
