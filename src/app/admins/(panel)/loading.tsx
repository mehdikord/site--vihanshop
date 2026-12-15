/** Shown instantly while an admin page loads its data (the sidebar and topbar stay in place). */
export default function PanelLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">در حال بارگذاری…</span>
      <div className="h-8 w-52 animate-pulse rounded-lg bg-ink/[0.07]" />
      <div className="mt-2 h-4 w-80 max-w-full animate-pulse rounded-md bg-ink/[0.05]" />
      <div className="mt-8 overflow-hidden rounded-2xl border border-border/70 bg-white/80">
        <div className="h-16 border-b border-border/60" />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-border/40 px-5 py-4 last:border-0">
            <div className="size-11 shrink-0 animate-pulse rounded-xl bg-ink/[0.06]" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/5 animate-pulse rounded bg-ink/[0.07]" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-ink/[0.05]" />
            </div>
            <div className="hidden h-6 w-20 animate-pulse rounded-full bg-ink/[0.05] sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
