/** Placeholder card shown while events load. */
export function EventSkeleton() {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
      <div className="aspect-[8/3.4] animate-pulse bg-line/70" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-line/70" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-line/70" />
        <div className="h-3 w-full animate-pulse rounded bg-line/70" />
        <div className="h-1.5 w-full animate-pulse rounded-full bg-line/70" />
      </div>
    </div>
  );
}