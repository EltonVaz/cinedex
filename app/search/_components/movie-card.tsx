import Image from "next/image";
import Link from "next/link";
import { focusRing } from "@/app/_components/focus-ring";
import { FilmIcon } from "@/app/_components/icons";
import type { MovieSummary } from "@/lib/services/movie-search";

export function MovieCard({ movie }: { movie: MovieSummary }) {
  return (
    <Link
      href={`/movies/${movie.tmdbId}`}
      className={`flex flex-col gap-1.5 rounded-md ${focusRing}`}
    >
      {movie.posterUrl ? (
        <Image
          src={movie.posterUrl}
          // The title is right below, so the poster adds nothing to read out.
          alt=""
          width={342}
          height={513}
          unoptimized
          className="aspect-2/3 w-full rounded-md bg-surface object-cover"
        />
      ) : (
        <div className="flex aspect-2/3 flex-col items-center justify-center gap-2 rounded-md border border-border bg-surface text-[13px] text-muted">
          <FilmIcon />
          No poster
        </div>
      )}
      <span className="text-sm leading-[1.3] font-medium wrap-anywhere">
        {movie.title}
      </span>
      {movie.year && (
        <span className="text-[13px] text-muted">{movie.year}</span>
      )}
    </Link>
  );
}
