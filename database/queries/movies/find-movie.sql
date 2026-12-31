/* @name FindMovie */
SELECT
  tmdb_id AS "tmdbId",
  title,
  last_fetched_at AS "lastFetchedAt"
FROM movies
WHERE tmdb_id = :tmdbId!;
