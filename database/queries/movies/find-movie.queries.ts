/** Types generated for queries found in "database/queries/movies/find-movie.sql" */
import { PreparedQuery } from '@pgtyped/runtime';

/** 'FindMovie' parameters type */
export interface IFindMovieParams {
  tmdbId: number;
}

/** 'FindMovie' return type */
export interface IFindMovieResult {
  lastFetchedAt: Date;
  title: string;
  tmdbId: number;
}

/** 'FindMovie' query type */
export interface IFindMovieQuery {
  params: IFindMovieParams;
  result: IFindMovieResult;
}

const findMovieIR: any = {"usedParamSet":{"tmdbId":true},"params":[{"name":"tmdbId","required":true,"transform":{"type":"scalar"},"locs":[{"a":104,"b":111}]}],"statement":"SELECT\n  tmdb_id AS \"tmdbId\",\n  title,\n  last_fetched_at AS \"lastFetchedAt\"\nFROM movies\nWHERE tmdb_id = :tmdbId!"};

/**
 * Query generated from SQL:
 * ```
 * SELECT
 *   tmdb_id AS "tmdbId",
 *   title,
 *   last_fetched_at AS "lastFetchedAt"
 * FROM movies
 * WHERE tmdb_id = :tmdbId!
 * ```
 */
export const findMovie = new PreparedQuery<IFindMovieParams,IFindMovieResult>(findMovieIR);


