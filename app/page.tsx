import { SearchBox } from "./_components/search-box";

export default function Home() {
  return (
    // `<main>` already adds 32px of the space below the header.
    <div className="mx-auto flex max-w-[640px] flex-col gap-4 pt-1 text-center md:pt-[calc(20vh-2rem)]">
      <h1 className="text-[36px] leading-[1.08] font-bold tracking-[-0.04em] md:text-[41px]">
        Find a movie
      </h1>
      <p className="text-[17px] leading-normal text-muted">
        Type a title to see its cast, director, runtime, and plot.
      </p>
      <div className="pt-1.5">
        <SearchBox />
      </div>
    </div>
  );
}
