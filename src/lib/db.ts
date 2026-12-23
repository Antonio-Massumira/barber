import { Pool } from "pg";

const globalForPg = globalThis as typeof globalThis & { barberPool?: Pool };

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalForPg.barberPool) {
    globalForPg.barberPool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }

  return globalForPg.barberPool;
}
