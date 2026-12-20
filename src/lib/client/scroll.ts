"use client";

export type NavScrollMode = "instant" | "smooth";

let cancelActiveScroll: (() => void) | null = null;
let pendingNavScroll: { mode: NavScrollMode; ts: number } | null = null;

const NAV_SCROLL_TTL_MS = 8000;

/** Unconditionally reset document scroll position across all scroll roots. */
export function scrollTopImmediate() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  if (document.body) document.body.scrollTop = 0;
}

export function cancelSmoothScroll() {
  cancelActiveScroll?.();
  cancelActiveScroll = null;
}

/** Remember how the next cross-page arrival should reset scroll. */
export function queueNavScroll(mode: NavScrollMode) {
  pendingNavScroll = { mode, ts: Date.now() };
}

export function clearNavScroll() {
  pendingNavScroll = null;
}

export function consumeNavScroll(): NavScrollMode | null {
  const entry = pendingNavScroll;
  pendingNavScroll = null;
  if (!entry || Date.now() - entry.ts > NAV_SCROLL_TTL_MS) return null;
  return entry.mode;
}

function currentScrollY(): number {
  return Math.max(
    window.scrollY,
    document.documentElement.scrollTop,
    document.body?.scrollTop ?? 0,
  );
}

/**
 * Snappy, silky cubic ease-out scroll to top (max ~360ms regardless of page height).
 * Reads startY on the first animation frame (after any route/filter layout commit so
 * shrinking pages never stall), uses instant per-frame updates so CSS scroll-behavior
 * never fights it, respects prefers-reduced-motion, and cancels on user input.
 */
export function smoothScrollTop(durationMs = 360) {
  if (typeof window === "undefined") return;
  cancelSmoothScroll();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    scrollTopImmediate();
    return;
  }

  let rafId = 0;
  let stopped = false;
  let start = 0;
  let startY = -1;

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
    if (startY < 0) {
      startY = currentScrollY();
      if (startY <= 2) {
        scrollTopImmediate();
        stop();
        return;
      }
      start = now;
    }
    const t = Math.min(1, (now - start) / durationMs);
    const eased = 1 - (1 - t) ** 3;
    const nextTop = Math.round(startY * (1 - eased));
    if (t >= 1 || nextTop <= 0) {
      scrollTopImmediate();
      stop();
      return;
    }
    window.scrollTo({ top: nextTop, behavior: "instant" });
    rafId = requestAnimationFrame(step);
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
