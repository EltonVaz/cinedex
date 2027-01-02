import "server-only";

import { searchTmdbMovies, TmdbError } from "@/lib/providers/tmdb";

export type MovieSummary = {
  tmdbId: number;
  title: string;
  year: string | null;
  posterUrl: string | null;
};

export type MovieSearch =
  | { status: "success"; movies: MovieSummary[]; countText: string }
  | { status: "empty" }
  | { status: "error" };

/** Cleans up the `title` URL parameter. Returns "" when missing or blank. */
export function normalizeTitle(title: string | string[] | undefined): string {
  const first = Array.isArray(title) ? title[0] : title;
  return (first ?? "").trim().replace(/\s+/g, " ");
}

export async function searchMovies(title: string): Promise<MovieSearch> {
  // Lowercase so "Moon" and "moon" share a cache entry.
  const query = normalizeTitle(title).toLowerCase();
  if (!query) return { status: "empty" };

  try {
    const { movies, totalResults } = await searchTmdbMovies(query);
    if (movies.length === 0) return { status: "empty" };
    return {
      status: "success",
      movies: movies.map(({ releaseDate, ...movie }) => ({
        ...movie,
        year: releaseDate?.slice(0, 4) ?? null,
      })),
      countText: formatCount(movies.length, totalResults),
    };
  } catch (error) {
    if (!(error instanceof TmdbError)) throw error;
    console.error("Movie search failed:", error.message);
    return { status: "error" };
  }
}

function formatCount(shown: number, total: number): string {
  const count = `${total.toLocaleString("en-US")} ${total === 1 ? "movie" : "movies"}`;
  return total > shown ? `Showing the first ${shown} of ${count}` : count;
}
