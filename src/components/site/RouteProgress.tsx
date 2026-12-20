"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

/**
 * Quiet 2px champagne-brass progress hairline at the top edge during cross-page
 * navigations + a subtle arrival cue on <main> so route changes feel immediate
 * and unmistakable even on high-latency mobile connections.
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
          start();
        }
      } catch {
        // ignore malformed href
      }
    };

    window.addEventListener("site-nav-start", start);
    document.addEventListener("click", onDocClick, true);
    return () => {
      window.removeEventListener("site-nav-start", start);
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

    // Subtle arrival transition on <main>; remove class on completion so sticky descendants stay crisp.
    const main = document.getElementById("main");
    if (main && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      main.classList.remove("page-arrive");
      void main.offsetWidth;
      main.classList.add("page-arrive");
      const cleanup = () => main.classList.remove("page-arrive");
      main.addEventListener("animationend", cleanup, { once: true });
    }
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
