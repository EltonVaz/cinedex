import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SearchBox } from "@/app/_components/search-box";
import { normalizeTitle } from "@/lib/services/movie-search";
import { SearchLoading } from "./_components/search-loading";
import { SearchResults } from "./_components/search-results";

export async function generateMetadata({
  searchParams,
}: PageProps<"/search">): Promise<Metadata> {
  const title = normalizeTitle((await searchParams).title);
  return { title: `Results for “${title}”` };
}

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const title = normalizeTitle((await searchParams).title);
  // Must stay outside <Suspense>, so it runs before anything is sent.
  if (!title) redirect("/");

  return (
    <div className="pt-1">
      <SearchBox title={title} />
      {/* The key shows the loading state again for each new title. */}
      <Suspense key={title} fallback={<SearchLoading />}>
        <SearchResults title={title} />
      </Suspense>
    </div>
  );
}
