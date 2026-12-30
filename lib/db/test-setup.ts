import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Fixed on purpose: tests clear tables, so they must never reach another database.
export const TEST_DATABASE_URL =
  "postgresql://cinedex:cinedex@localhost:5432/cinedex_test";

/** Vitest `globalSetup`: applies migrations with the same script CI uses. */
export default function setup() {
  const script = fileURLToPath(
    new URL("../../database/scripts/migrate.mts", import.meta.url),
  );
  const result = spawnSync(process.execPath, [script], {
    encoding: "utf8",
    env: { ...process.env, DATABASE_URL_UNPOOLED: TEST_DATABASE_URL },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Test database migration failed.\n${result.stderr}`);
  }
}
