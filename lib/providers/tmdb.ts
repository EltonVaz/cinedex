import "server-only";

const SEARCH_URL = "https://api.themoviedb.org/3/search/movie";
const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w342";

const CACHE_SECONDS = 60 * 60 * 24;

// Both tries and the wait between them must fit in TOTAL_MS.
const TOTAL_MS = 5_000;
const FIRST_TRY_MS = 2_000;
const RETRY_WAIT_MS = 1_000;
const MIN_SECOND_TRY_MS = 500;

export type TmdbMovie = {
  tmdbId: number;
  title: string;
  /** `YYYY-MM-DD`, or null when TMDB has no date. */
  releaseDate: string | null;
  posterUrl: string | null;
};

export type TmdbSearchResults = {
  movies: TmdbMovie[];
  totalResults: number;
};

/** The message is for server logs. It never contains the token. */
export class TmdbError extends Error {
  override name = "TmdbError";
  readonly canRetry: boolean;
  readonly retryAfterMs: number;

  constructor(message: string, { canRetry = false, retryAfterMs = 0 } = {}) {
    super(message);
    this.canRetry = canRetry;
    this.retryAfterMs = retryAfterMs;
  }
}

/** Returns the first page of results, in TMDB's order. */
export async function searchTmdbMovies(
  title: string,
): Promise<TmdbSearchResults> {
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN?.trim();
  if (!token) {
    throw new TmdbError("TMDB_API_READ_ACCESS_TOKEN is not set.");
  }

  const query = new URLSearchParams({
    query: title,
    include_adult: "false",
    page: "1",
  });
  const url = `${SEARCH_URL}?${query}`;

  const deadline = Date.now() + TOTAL_MS;
  let firstError: TmdbError;
  try {
    return parseResults(await fetchJson(url, token, FIRST_TRY_MS));
  } catch (error) {
    if (!(error instanceof TmdbError) || !error.canRetry) throw error;
    firstError = error;
  }

  const waitMs = Math.max(RETRY_WAIT_MS, firstError.retryAfterMs);
  if (Date.now() + waitMs + MIN_SECOND_TRY_MS > deadline) {
    throw new TmdbError(
      `${firstError.message} Not retried: TMDB asked for a ${waitMs / 1_000}s wait.`,
    );
  }
  console.warn(`${firstError.message} Retrying in ${waitMs / 1_000}s.`);
  await new Promise((resolve) => setTimeout(resolve, waitMs));
  return parseResults(await fetchJson(url, token, deadline - Date.now()));
}

async function fetchJson(
  url: string,
  token: string,
  timeoutMs: number,
): Promise<unknown> {
  const controller = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  // The signal alone isn't enough: Next.js may first wait for another request
  // that is filling the same cache entry, and that wait ignores the signal.
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new TmdbError(`TMDB didn't respond within ${timeoutMs}ms.`, {
          canRetry: true,
        }),
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([
      request(url, token, controller.signal),
      timeout,
    ]);
  } catch (error) {
    // Stops a slow request and frees the connection of a failed one.
    controller.abort();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function request(
  url: string,
  token: string,
  signal: AbortSignal,
): Promise<unknown> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      signal,
      // Next.js stores only 200 responses, so errors are never cached.
      cache: "force-cache",
      next: { revalidate: CACHE_SECONDS },
    });
    if (!response.ok) {
      throw new TmdbError(`TMDB responded with ${response.status}.`, {
        canRetry: response.status === 429 || response.status >= 500,
        retryAfterMs: parseRetryAfter(response.headers.get("Retry-After")),
      });
    }
    return await response.json();
  } catch (error) {
    if (error instanceof TmdbError) throw error;
    if (error instanceof SyntaxError) {
      throw new TmdbError("TMDB sent a response that isn't valid JSON.");
    }
    throw new TmdbError(
      `TMDB request failed: ${describeError(error, token)}.`,
      { canRetry: true },
    );
  }
}

/** Reads seconds or an HTTP date. Returns 0 when missing or invalid. */
function parseRetryAfter(value: string | null): number {
  if (!value) return 0;
  const seconds = Number(value);
  const ms = Number.isNaN(seconds)
    ? Date.parse(value) - Date.now()
    : seconds * 1_000;
  return ms > 0 ? ms : 0;
}

/** Node puts the header value in some errors, so the token is removed. */
function describeError(error: unknown, token: string): string {
  if (!(error instanceof Error)) return "unknown error";
  const cause = error.cause instanceof Error ? ` (${error.cause.message})` : "";
  return `${error.message}${cause}`.replaceAll(token, "[token]");
}

type SearchResponse = {
  results: {
    id: number;
    title: string;
    release_date?: string | null;
    poster_path?: string | null;
  }[];
  total_results: number;
};

function parseResults(data: unknown): TmdbSearchResults {
  const response = data as Partial<SearchResponse> | null;
  if (
    !Array.isArray(response?.results) ||
    typeof response.total_results !== "number"
  ) {
    throw new TmdbError("TMDB sent a response in an unexpected format.");
  }
  return {
    movies: response.results.map((movie) => ({
      tmdbId: movie.id,
      title: movie.title,
      releaseDate: movie.release_date || null,
      posterUrl: movie.poster_path
        ? `${POSTER_BASE_URL}${movie.poster_path}`
        : null,
    })),
    totalResults: response.total_results,
  };
}
