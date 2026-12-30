/* @name SaveMovie */
INSERT INTO movies (tmdb_id, title, last_fetched_at)
VALUES (:tmdbId!, :title!, :lastFetchedAt!)
ON CONFLICT (tmdb_id) DO UPDATE SET
  title = EXCLUDED.title,
  last_fetched_at = EXCLUDED.last_fetched_at;
