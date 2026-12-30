import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

const integrationTests = "**/*.integration.test.ts";

export default defineConfig({
  resolve: {
    // Use the `@/` alias from tsconfig.json.
    tsconfigPaths: true,
    alias: {
      // `server-only` throws outside a React Server environment.
      "server-only": fileURLToPath(
        new URL("./node_modules/server-only/empty.js", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["**/*.test.ts"],
          exclude: [...configDefaults.exclude, integrationTests],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: [integrationTests],
          globalSetup: "./lib/db/test-setup.ts",
          // Test files share one database.
          fileParallelism: false,
        },
      },
    ],
  },
});
