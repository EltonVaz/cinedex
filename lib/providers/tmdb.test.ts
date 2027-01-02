import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { searchTmdbMovies, TmdbError } from "@/lib/providers/tmdb";

const TOKEN = "test-token";
const fetchMock = vi.fn<typeof fetch>();

const noResults = { results: [], total_results: 0 };

/** Runs a search with fake time, and reports how long it took. */
async function search(title = "moon") {
  const start = Date.now();
  const settled = searchTmdbMovies(title).then(
    (results) => ({ results, error: undefined, ms: Date.now() - start }),
    (error: unknown) => ({ results: undefined, error, ms: Date.now() - start }),
  );
  await vi.runAllTimersAsync();
  return settled;
}

function respondAfter(ms: number, body: unknown) {
  return () =>
    new Promise<Response>((resolve) =>
      setTimeout(() => resolve(Response.json(body)), ms),
    );
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TMDB_API_READ_ACCESS_TOKEN", TOKEN);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

test("returns movies in TMDB's order", async () => {
  fetchMock.mockResolvedValueOnce(
    Response.json({
      results: [
        {
          id: 17431,
          title: "Moon",
          release_date: "2009-06-12",
          poster_path: "/moon.jpg",
        },
        { id: 2, title: "Moon 2", release_date: "", poster_path: null },
      ],
      total_results: 143,
    }),
  );

  expect((await search()).results).toEqual({
    movies: [
      {
        tmdbId: 17431,
        title: "Moon",
        releaseDate: "2009-06-12",
        posterUrl: "https://image.tmdb.org/t/p/w342/moon.jpg",
      },
      { tmdbId: 2, title: "Moon 2", releaseDate: null, posterUrl: null },
    ],
    totalResults: 143,
  });
});

test("asks for page 1 without adult movies, cached for a day", async () => {
  fetchMock.mockResolvedValueOnce(Response.json(noResults));

  await search("moon & sun");

  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe(
    "https://api.themoviedb.org/3/search/movie?query=moon+%26+sun&include_adult=false&page=1",
  );
  expect(init).toMatchObject({
    headers: { Authorization: `Bearer ${TOKEN}` },
    cache: "force-cache",
    next: { revalidate: 86_400 },
  });
});

test.each([429, 500, 503])("retries a %i once, after 1 second", async (status) => {
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status }))
    .mockResolvedValueOnce(Response.json(noResults));

  const { results, ms } = await search();

  expect(results).toEqual({ movies: [], totalResults: 0 });
  expect(ms).toBe(1_000);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("stops after the second failure", async () => {
  fetchMock.mockImplementation(async () => new Response(null, { status: 503 }));

  const { error } = await search();

  expect(error).toBeInstanceOf(TmdbError);
  expect(error).toHaveProperty("message", "TMDB responded with 503.");
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test.each([
  ["seconds", () => "3"],
  ["a date", () => new Date(Date.now() + 3_000).toUTCString()],
])("waits for a Retry-After in %s", async (_, retryAfter) => {
  vi.setSystemTime("2027-01-02T12:00:00Z");
  fetchMock
    .mockResolvedValueOnce(
      new Response(null, {
        status: 429,
        headers: { "Retry-After": retryAfter() },
      }),
    )
    .mockResolvedValueOnce(Response.json(noResults));

  const { results, ms } = await search();

  expect(results).toBeDefined();
  expect(ms).toBe(3_000);
});

test("doesn't retry when Retry-After doesn't fit in 5 seconds", async () => {
  fetchMock.mockResolvedValueOnce(
    new Response(null, { status: 429, headers: { "Retry-After": "30" } }),
  );

  const { error, ms } = await search();

  expect(error).toHaveProperty(
    "message",
    "TMDB responded with 429. Not retried: TMDB asked for a 30s wait.",
  );
  expect(ms).toBe(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("retries a network error", async () => {
  fetchMock
    .mockRejectedValueOnce(new TypeError("fetch failed"))
    .mockResolvedValueOnce(Response.json(noResults));

  expect((await search()).results).toBeDefined();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("retries a slow response", async () => {
  fetchMock
    .mockImplementationOnce(respondAfter(10_000, noResults))
    .mockResolvedValueOnce(Response.json(noResults));

  const { results, ms } = await search();

  expect(results).toBeDefined();
  expect(ms).toBe(3_000);
  expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
});

test("gives up after 5 seconds in total", async () => {
  fetchMock.mockImplementation(respondAfter(10_000, noResults));

  const { error, ms } = await search();

  expect(error).toBeInstanceOf(TmdbError);
  expect(ms).toBe(5_000);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("also times out while reading the response", async () => {
  fetchMock.mockImplementation(async () => new Response(new ReadableStream()));

  expect((await search()).ms).toBe(5_000);
});

test.each([400, 401, 404])("doesn't retry a %i", async (status) => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status }));

  const { error, ms } = await search();

  expect(error).toHaveProperty("message", `TMDB responded with ${status}.`);
  expect(ms).toBe(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each(["not json", "{}"])("doesn't retry an invalid body: %s", async (body) => {
  fetchMock.mockResolvedValueOnce(new Response(body));

  expect((await search()).error).toBeInstanceOf(TmdbError);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("doesn't call TMDB without a token", async () => {
  vi.stubEnv("TMDB_API_READ_ACCESS_TOKEN", "");

  const { error } = await search();

  expect(error).toHaveProperty(
    "message",
    "TMDB_API_READ_ACCESS_TOKEN is not set.",
  );
  expect(fetchMock).not.toHaveBeenCalled();
});

test("removes the token from error messages", async () => {
  fetchMock.mockRejectedValue(
    new TypeError(`"Bearer ${TOKEN}" is an invalid header value.`, {
      cause: new Error(`bad header ${TOKEN}`),
    }),
  );

  const { error } = await search();

  expect(String(error)).toContain("[token]");
  expect(String(error)).not.toContain(TOKEN);
  expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain(
    TOKEN,
  );
});
