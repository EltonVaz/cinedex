import { Pool } from "pg";
import { afterAll, beforeEach, expect, test } from "vitest";

import { findMovie } from "@/database/queries/movies/find-movie.queries";
import { saveMovie } from "@/database/queries/movies/save-movie.queries";
import { TEST_DATABASE_URL } from "@/lib/db/test-setup";

const pool = new Pool({ connectionString: TEST_DATABASE_URL });

const movie = {
  tmdbId: 603,
  title: "The Matrix",
  lastFetchedAt: new Date("2026-12-29T12:00:00Z"),
};

beforeEach(async () => {
  await pool.query("DELETE FROM movies");
});

afterAll(async () => {
  await pool.end();
});

test("saves and finds a movie", async () => {
  await saveMovie.run(movie, pool);

  expect(await findMovie.run({ tmdbId: movie.tmdbId }, pool)).toEqual([movie]);
});

test("updates a movie that was already saved", async () => {
  const updated = {
    ...movie,
    title: "The Matrix (updated)",
    lastFetchedAt: new Date("2026-12-30T12:00:00Z"),
  };

  await saveMovie.run(movie, pool);
  await saveMovie.run(updated, pool);

  expect(await findMovie.run({ tmdbId: movie.tmdbId }, pool)).toEqual([updated]);
});
