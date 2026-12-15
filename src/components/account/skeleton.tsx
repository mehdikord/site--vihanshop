/** Placeholder for an account page while its data loads. */
export function ContentSkeleton() {
  return (
    <div className="mt-6 lg:mt-0">
      <div className="h-9 w-56 animate-pulse rounded-xl bg-muted" />
      <div className="mt-2 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-[1.75rem] bg-milk" />
        ))}
      </div>
    </div>
  );
}
