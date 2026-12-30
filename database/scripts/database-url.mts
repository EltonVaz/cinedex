import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const envFile = fileURLToPath(new URL("../../.env.local", import.meta.url));

/** Reads DATABASE_URL_UNPOOLED. Variables that are already set win over .env.local. */
export function getDatabaseUrl(): string {
  if (existsSync(envFile)) process.loadEnvFile(envFile);

  const url = process.env.DATABASE_URL_UNPOOLED;
  if (!url) {
    console.error("DATABASE_URL_UNPOOLED is not set. See .env.example.");
    process.exit(1);
  }
  return url;
}
