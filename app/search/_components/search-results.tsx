import { SearchIcon } from "@/app/_components/icons";
import { Message } from "@/app/_components/message";
import { searchMovies } from "@/lib/services/movie-search";
import { MovieCard } from "./movie-card";
import { SearchError } from "./search-error";

export async function SearchResults({ title }: { title: string }) {
  const search = await searchMovies(title);

  if (search.status === "error") return <SearchError />;

  if (search.status === "empty") {
    return (
      <div className="pt-16">
        <Message
          icon={<SearchIcon />}
          heading={`No movies found for “${title}”`}
        />
      </div>
    );
  }

  return (
    <div className="pt-[30px]">
      <h1 className="text-2xl font-bold tracking-[-0.03em] wrap-anywhere">
        Results for “{title}”
      </h1>
      <p className="mt-1 text-sm text-muted">{search.countText}</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-5">
        {search.movies.map((movie) => (
          <li key={movie.tmdbId} className="min-w-0">
            <MovieCard movie={movie} />
          </li>
        ))}
      </ul>
    </div>
  );
}
