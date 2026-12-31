// Applies pending migrations. Run with `npm run db:migrate`.
import { readdirSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

import { Client } from "pg";
import Postgrator from "postgrator";

import { getDatabaseUrl } from "./database-url.mts";

const migrationsDir = fileURLToPath(new URL("../migrations/", import.meta.url));
const schemaTable = "schemaversion";

/** Postgrator silently ignores files whose names it doesn't understand. */
function checkFileNames() {
  const files = readdirSync(migrationsDir).filter((file) => !file.startsWith("."));
  if (files.length === 0) throw new Error("No migrations found.");
  for (const file of files) {
    if (!/^\d{4}\.do\.(ddl|dml)-[a-z0-9-]+\.sql$/.test(file)) {
      throw new Error(
        `${file}: the name must look like 0001.do.ddl-description.sql (or dml).`,
      );
    }
  }
}

/** Stops if an applied migration was edited or removed, or if one was skipped. */
async function checkHistory(client: Client, postgrator: Postgrator) {
  const migrations = await postgrator.getMigrations();
  const databaseVersion = await postgrator.getDatabaseVersion();
  if (databaseVersion === 0) return;

  const { rows } = await client.query<{ version: string; md5: string }>(
    `SELECT version, md5 FROM ${schemaTable} WHERE version > 0`,
  );
  const applied = new Map(rows.map((row) => [Number(row.version), row.md5]));

  for (const { version, md5, filename } of migrations) {
    const file = basename(filename);
    if (applied.has(version)) {
      if (applied.get(version) !== md5) {
        throw new Error(
          `${file} was edited after it was applied. Undo the edit and add a new migration.`,
        );
      }
    } else if (version < databaseVersion) {
      throw new Error(
        `${file} was skipped: migration ${databaseVersion} already ran. Give it a higher number.`,
      );
    }
  }

  // Newer versions than any file are fine: redeploying older code is a valid rollback.
  const versions = new Set(migrations.map(({ version }) => version));
  const newestFile = Math.max(...versions);
  for (const version of applied.keys()) {
    if (version < newestFile && !versions.has(version)) {
      throw new Error(`The file for applied migration ${version} is missing.`);
    }
  }
}

const client = new Client({ connectionString: getDatabaseUrl() });
const postgrator = new Postgrator({
  driver: "pg",
  migrationPattern: `${migrationsDir}*.sql`,
  schemaTable,
  // Same checksum whatever line endings Git checks out.
  newline: "LF",
  execQuery: (query) => client.query(query),
});

let running: Postgrator.Migration | undefined;
postgrator.on("migration-started", (migration) => {
  running = migration;
});
postgrator.on("migration-finished", () => {
  running = undefined;
});

try {
  checkFileNames();
  await client.connect();
  // Postgrator doesn't use a transaction for the whole run.
  await client.query("BEGIN");
  await checkHistory(client, postgrator);
  const applied = await postgrator.migrate();
  await client.query("COMMIT");

  for (const { filename } of applied) console.log(`Applied ${basename(filename)}`);
  console.log("Migrations are up to date.");
} catch (error) {
  // Closing the connection below rolls back the open transaction.
  console.error("Migration failed. Nothing was changed.");
  if (running) {
    console.error(`\n${basename(running.filename)}:\n${running.getSql()}`);
  }
  // Postgrator adds this list, but those migrations were rolled back too.
  if (error instanceof Error) Reflect.deleteProperty(error, "appliedMigrations");
  console.error(error);
  process.exitCode = 1;
} finally {
  await client.end();
}
