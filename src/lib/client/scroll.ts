"use client";

let cancelActiveScroll: (() => void) | null = null;

/**
 * Snappy, silky cubic ease-out scroll to top (max ~360ms regardless of page height).
 * Uses instant per-frame updates so CSS scroll-behavior never fights it, respects
 * prefers-reduced-motion, and cancels immediately if the user touches/wheels/keys.
 */
export function smoothScrollTop(durationMs = 360) {
  if (typeof window === "undefined") return;
  cancelActiveScroll?.();
  cancelActiveScroll = null;

  const startY = window.scrollY;
  if (startY <= 2) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  let rafId = 0;
  let stopped = false;
  const start = performance.now();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
    if (cancelActiveScroll === stop) cancelActiveScroll = null;
  };

  cancelActiveScroll = stop;
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop, { passive: true });

  const step = (now: number) => {
    if (stopped) return;
    const t = Math.min(1, (now - start) / durationMs);
    const eased = 1 - (1 - t) ** 3;
    window.scrollTo({ top: Math.round(startY * (1 - eased)), behavior: "instant" });
    if (t < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      stop();
    }
  };

  rafId = requestAnimationFrame(step);
}

/** Notify the top progress bar that a cross-page client navigation started. */
export function notifyNavStart() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("site-nav-start"));
  }
}

/** Notify WorksExplorer immediately when navigating within /works (?cat / ?q / reset). */
export function notifyWorksNavigate(search: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("works-navigate", { detail: { search } }));
  }
}
