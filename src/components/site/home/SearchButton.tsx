"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

/** Name of the window event that asks the header to open the site search. */
export const OPEN_SEARCH_EVENT = "open-search";

const FALLBACK = "/works?focus=search";

/**
 * «جستجو در کارها»: asks the header's search overlay to open (a window
 * CustomEvent "open-search"). If no search dialog has opened shortly after,
 * it goes to the works page with the search open instead; without JS it is a
 * plain link there.
 */
export default function SearchButton({ className, children }: { className?: string; children: ReactNode }) {
  const router = useRouter();
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const handled = !window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT, { cancelable: true }));
    if (handled) return;
    window.setTimeout(() => {
      if (!document.querySelector('[role="dialog"]')) router.push(FALLBACK);
    }, 250);
  }
  return (
    <Link href={FALLBACK} onClick={onClick} className={className}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" strokeLinecap="round" />
      </svg>
      {children}
    </Link>
  );
}
