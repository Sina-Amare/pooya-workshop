"use client";

import Link, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import {
  type NavScrollMode,
  notifyNavStart,
  notifyWorksNavigate,
  queueNavScroll,
  smoothScrollTop,
} from "@/lib/client/scroll";

type Props = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    href: string;
    children: ReactNode;
    /** Set false to disable smooth scroll-to-top on same-page clicks. */
    scrollTopOnSamePage?: boolean;
    /** How cross-page arrival scrolls to top: "instant" (default) or "smooth" (e.g. footer links). */
    scrollMode?: NavScrollMode;
  };

/**
 * Reliable site navigation link:
 * 1. Exact same URL -> smoothly glides to top instead of being a dead Next.js no-op.
 * 2. Same `/works` route with changed query (including `/works?cat=X` -> `/works` reset) ->
 *    updates history + WorksExplorer synchronously in 0ms and smoothly glides to top,
 *    bypassing Next.js 16's static-route query-reset bug.
 * 3. Cross-page navigation -> blurs persistent shell links (so focus never stays trapped
 *    in the footer), queues reliable arrival scroll-to-top, and lights up the top brass
 *    progress indicator immediately.
 */
export default function SiteLink({
  href,
  onClick,
  scrollTopOnSamePage = true,
  scrollMode = "instant",
  scroll,
  children,
  ...rest
}: Props) {
  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      (rest.target && rest.target !== "_self")
    ) {
      onClick?.(e);
      return;
    }

    const current = new URL(window.location.href);
    const target = new URL(href, current.origin);

    if (target.origin !== current.origin) {
      onClick?.(e);
      return;
    }

    const samePath = target.pathname === current.pathname;
    const sameSearch = target.search === current.search;

    if (samePath && sameSearch && !target.hash) {
      e.preventDefault();
      e.currentTarget.blur();
      onClick?.(e);
      if (scrollTopOnSamePage) smoothScrollTop(360);
      return;
    }

    // Same /works pathname with different query (e.g. /works?cat=X -> /works or -> /works?cat=Y)
    if (samePath && target.pathname === "/works" && !target.hash && !target.searchParams.has("focus")) {
      e.preventDefault();
      e.currentTarget.blur();
      onClick?.(e);
      const nextUrl = `${target.pathname}${target.search}`;
      window.history.pushState(null, "", nextUrl);
      notifyWorksNavigate(target.search);
      if (scrollTopOnSamePage) smoothScrollTop(340);
      return;
    }

    e.currentTarget.blur();
    onClick?.(e);
    if (!target.hash) queueNavScroll(scrollMode);
    notifyNavStart();
  }

  // For smooth cross-page links (e.g. footer), disable Next.js's instant scroll jump
  // so RouteProgress smoothly glides from the footer to top once the new page commits.
  const linkScroll = scroll ?? (scrollMode === "smooth" ? false : undefined);

  return (
    <Link href={href} scroll={linkScroll} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
