import "server-only";

import { Pool } from "pg";

let pool: Pool | undefined;

/** Creates the pool on first use, so importing this file needs no database. */
export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. See .env.example.");
    }
    pool = new Pool({ connectionString });
    // Without a listener, losing an idle connection would crash the process.
    pool.on("error", (error) => {
      console.error("Idle database connection failed:", error.message);
    });
  }
  return pool;
}
