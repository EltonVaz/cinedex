import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { normalizeTitle, searchMovies } from "@/lib/services/movie-search";

const fetchMock = vi.fn<typeof fetch>();

function mockResults(shown: number, total: number) {
  fetchMock.mockResolvedValueOnce(
    Response.json({
      results: Array.from({ length: shown }, (_, index) => ({
        id: index + 1,
        title: `Moon ${index + 1}`,
        release_date: "2009-06-12",
        poster_path: null,
      })),
      total_results: total,
    }),
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TMDB_API_READ_ACCESS_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test.each([
  ["  The   Dark \t Knight ", "The Dark Knight"],
  [["Moon", "Alien"], "Moon"],
  ["   ", ""],
  [undefined, ""],
  [[], ""],
])("normalizes %j to %j", (title, expected) => {
  expect(normalizeTitle(title)).toBe(expected);
});

test("returns movies with a year only when there is a release date", async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json({
      results: [
        { id: 1, title: "Moon", release_date: "2009-06-12", poster_path: "/a.jpg" },
        { id: 2, title: "Moon 2", release_date: "", poster_path: null },
      ],
      total_results: 2,
    }),
  );

  expect(await searchMovies("moon")).toEqual({
    status: "success",
    movies: [
      {
        tmdbId: 1,
        title: "Moon",
        year: "2009",
        posterUrl: "https://image.tmdb.org/t/p/w342/a.jpg",
      },
      { tmdbId: 2, title: "Moon 2", year: null, posterUrl: null },
    ],
    countText: "2 movies",
  });
});

test.each([
  [1, 1, "1 movie"],
  [12, 12, "12 movies"],
  [20, 20, "20 movies"],
  [20, 143, "Showing the first 20 of 143 movies"],
  [20, 1234, "Showing the first 20 of 1,234 movies"],
])("with %i shown of %i, says %j", async (shown, total, countText) => {
  mockResults(shown, total);

  expect(await searchMovies("moon")).toMatchObject({ countText });
});

test("sends the same request for different capitals and spaces", async () => {
  mockResults(1, 1);
  mockResults(1, 1);

  await searchMovies("  The  MOON ");
  await searchMovies("the moon");

  expect(fetchMock.mock.calls[0][0]).toContain("query=the+moon&");
  expect(fetchMock.mock.calls[1][0]).toBe(fetchMock.mock.calls[0][0]);
});

test("reports no results", async () => {
  mockResults(0, 0);

  expect(await searchMovies("mooonn")).toEqual({ status: "empty" });
});

test.each(["", "   "])("doesn't call TMDB for a blank title: %j", async (title) => {
  expect(await searchMovies(title)).toEqual({ status: "empty" });
  expect(fetchMock).not.toHaveBeenCalled();
});

test("logs the cause and returns only an error status", async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));

  expect(await searchMovies("moon")).toEqual({ status: "error" });
  expect(console.error).toHaveBeenCalledWith(
    "Movie search failed:",
    "TMDB responded with 401.",
  );
});
