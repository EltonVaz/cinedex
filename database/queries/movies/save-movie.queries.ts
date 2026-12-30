/** Types generated for queries found in "database/queries/movies/save-movie.sql" */
import { PreparedQuery } from '@pgtyped/runtime';

export type DateOrString = Date | string;

/** 'SaveMovie' parameters type */
export interface ISaveMovieParams {
  lastFetchedAt: DateOrString;
  title: string;
  tmdbId: number;
}

/** 'SaveMovie' return type */
export type ISaveMovieResult = void;

/** 'SaveMovie' query type */
export interface ISaveMovieQuery {
  params: ISaveMovieParams;
  result: ISaveMovieResult;
}

const saveMovieIR: any = {"usedParamSet":{"tmdbId":true,"title":true,"lastFetchedAt":true},"params":[{"name":"tmdbId","required":true,"transform":{"type":"scalar"},"locs":[{"a":61,"b":68}]},{"name":"title","required":true,"transform":{"type":"scalar"},"locs":[{"a":71,"b":77}]},{"name":"lastFetchedAt","required":true,"transform":{"type":"scalar"},"locs":[{"a":80,"b":94}]}],"statement":"INSERT INTO movies (tmdb_id, title, last_fetched_at)\nVALUES (:tmdbId!, :title!, :lastFetchedAt!)\nON CONFLICT (tmdb_id) DO UPDATE SET\n  title = EXCLUDED.title,\n  last_fetched_at = EXCLUDED.last_fetched_at"};

/**
 * Query generated from SQL:
 * ```
 * INSERT INTO movies (tmdb_id, title, last_fetched_at)
 * VALUES (:tmdbId!, :title!, :lastFetchedAt!)
 * ON CONFLICT (tmdb_id) DO UPDATE SET
 *   title = EXCLUDED.title,
 *   last_fetched_at = EXCLUDED.last_fetched_at
 * ```
 */
export const saveMovie = new PreparedQuery<ISaveMovieParams,ISaveMovieResult>(saveMovieIR);


