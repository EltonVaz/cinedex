// Generates types for the SQL queries. Run with `npm run db:types`.
// With --check (`npm run db:check`), fails if the generated files were out of date.
import { spawnSync } from "node:child_process";
import { globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { getDatabaseUrl } from "./database-url.mts";

const root = fileURLToPath(new URL("../../", import.meta.url));
process.chdir(root);

const readGenerated = () =>
  new Map(
    globSync("database/queries/**/*.queries.ts").map((file) => [
      file,
      readFileSync(file, "utf8"),
    ]),
  );

const databaseUrl = getDatabaseUrl();
const before = readGenerated();

// Start clean, so files left from deleted queries don't stay around.
for (const file of before.keys()) rmSync(file);

const result = spawnSync(
  process.execPath,
  [
    "node_modules/@pgtyped/cli/lib/index.js",
    "--config",
    "database/pgtyped.config.json",
  ],
  {
    stdio: "inherit",
    // PgTyped reads options from any variable, and PGHOST and similar override the URL.
    env: { NODE_ENV: "development", DATABASE_URL: databaseUrl },
  },
);

const after = readGenerated();
// PgTyped can exit 0 without generating anything, for example if its config is invalid.
const missing = globSync("database/queries/**/*.sql").filter(
  (file) => !after.has(file.replace(/\.sql$/, ".queries.ts")),
);

if (result.status !== 0 || missing.length > 0) {
  for (const [file, content] of before) writeFileSync(file, content);
  console.error(
    "Generating the query types failed, so the existing files were kept. " +
      "Check that Postgres is running, the migrations are applied, and every query matches the tables.",
  );
  process.exit(1);
}

const changed = [...new Set([...before.keys(), ...after.keys()])].filter(
  (file) => before.get(file) !== after.get(file),
);

if (process.argv.includes("--check") && changed.length > 0) {
  console.error(
    `The query types were out of date:\n${changed.map((file) => `  ${file}`).join("\n")}\n` +
      "They have been regenerated. Review and commit them. " +
      "Running this check again here will pass, because the files are already updated.",
  );
  process.exit(1);
}
console.log("Query types are up to date.");
