import { ContentSkeleton } from "@/components/account/skeleton";

/** Shown instantly while an account page loads (the sidebar stays in place). */
export default function AccountLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">در حال بارگذاری…</span>
      <ContentSkeleton />
    </div>
  );
}
