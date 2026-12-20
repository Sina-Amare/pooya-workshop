"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  cancelSmoothScroll,
  clearNavScroll,
  consumeNavScroll,
  queueNavScroll,
  scrollTopImmediate,
  smoothScrollTop,
} from "@/lib/client/scroll";

/**
 * Quiet 2px champagne-brass progress hairline at the top edge during cross-page
 * navigations + guaranteed scroll-to-top + a subtle arrival cue on <main> so route
 * changes feel immediate and unmistakable even on high-latency mobile connections.
 */
function RouteProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const prevKey = useRef(routeKey);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timerRef = useRef<number | undefined>(undefined);
  const failsafeRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const start = () => {
      window.clearTimeout(timerRef.current);
      window.clearTimeout(failsafeRef.current);
      setState("loading");
      failsafeRef.current = window.setTimeout(() => setState("idle"), 4500);
    };

    const onDocClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const anchor = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) {
        return;
      }
      const raw = anchor.getAttribute("href") ?? "";
      if (!raw || raw.startsWith("#") || /^(tel:|mailto:|javascript:)/i.test(raw)) return;
      try {
        const curr = new URL(window.location.href);
        const next = new URL(anchor.href, curr.origin);
        if (next.origin === curr.origin && next.pathname !== curr.pathname) {
          if (!next.hash) queueNavScroll("instant");
          start();
        }
      } catch {
        // ignore malformed href
      }
    };

    const onPopState = () => {
      clearNavScroll();
      cancelSmoothScroll();
    };

    window.addEventListener("site-nav-start", start);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onDocClick, true);
    return () => {
      window.removeEventListener("site-nav-start", start);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onDocClick, true);
      window.clearTimeout(timerRef.current);
      window.clearTimeout(failsafeRef.current);
    };
  }, []);

  useEffect(() => {
    if (prevKey.current === routeKey) return;
    prevKey.current = routeKey;
    window.clearTimeout(failsafeRef.current);

    setState((curr) => (curr === "loading" ? "done" : curr));
    timerRef.current = window.setTimeout(() => setState("idle"), 260);

    // Guarantee scroll-to-top on forward cross-page navigations (never on popstate or #hash).
    const scrollMode = consumeNavScroll();
    let verifyRaf = 0;
    if (scrollMode && !window.location.hash) {
      // Release stale focus on persistent footer/header links so mobile browsers never anchor back down.
      const active = document.activeElement;
      if (active instanceof HTMLElement && active.closest("footer, header")) {
        active.blur();
      }
      if (scrollMode === "smooth") {
        smoothScrollTop(360);
      } else {
        scrollTopImmediate();
        verifyRaf = requestAnimationFrame(() => {
          if (window.scrollY > 2) scrollTopImmediate();
        });
      }
    }

    // Subtle arrival transition on <main>; remove class on completion so sticky descendants stay crisp.
    const main = document.getElementById("main");
    if (main && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      main.classList.remove("page-arrive");
      void main.offsetWidth;
      main.classList.add("page-arrive");
      const cleanup = () => main.classList.remove("page-arrive");
      main.addEventListener("animationend", cleanup, { once: true });
    }

    return () => {
      if (verifyRaf) cancelAnimationFrame(verifyRaf);
    };
  }, [routeKey]);

  if (state === "idle") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] overflow-hidden"
    >
      <div
        className={`h-full origin-right bg-brass ${
          state === "loading" ? "nav-progress-bar" : "w-full opacity-0 transition-opacity duration-200"
        }`}
      />
    </div>
  );
}

export default function RouteProgress() {
  return (
    <Suspense fallback={null}>
      <RouteProgressInner />
    </Suspense>
  );
}
