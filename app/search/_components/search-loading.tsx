export function SearchLoading() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 pt-16">
      <div className="size-10 animate-spin rounded-full border-4 border-border border-t-accent motion-reduce:animate-none" />
      <p className="text-base text-muted">Searching…</p>
    </div>
  );
}
