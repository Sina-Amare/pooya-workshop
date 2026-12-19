/**
 * Shown the moment a section of the admin is tapped, while the server sends
 * the page: a title bar and a few grey rows in the page's shape.
 */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="animate-pulse">
      <span className="sr-only">در حال باز شدن…</span>
      <div className="mb-6 h-8 w-40 rounded-md bg-line" />
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3">
            <div className="size-16 shrink-0 rounded-lg bg-line" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-line" />
              <div className="h-3 w-1/3 rounded bg-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
