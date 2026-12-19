"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import SmartImage from "@/components/site/SmartImage";
import type { ImageRef } from "@/lib/types";

export interface FilmItem {
  id: string;
  href: string;
  title: string;
  /** «۰۷» */
  label: string;
  image: ImageRef;
}

/**
 * A contact sheet of every work, drifting slowly sideways (CSS animation on a
 * doubled track, so it loops without a seam). It stops while hovered, focused
 * or touched, and can be swiped. With reduced motion it is a plain
 * horizontally scrollable row (the copy is hidden).
 */
export default function Filmstrip({ items, label }: { items: FilmItem[]; label: string }) {
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (items.length === 0) return null;

  const hold = () => {
    if (timer.current) clearTimeout(timer.current);
    setPaused(true);
  };
  const release = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPaused(false), 2500);
  };

  const style = { "--film-dur": `${Math.max(40, items.length * 5)}s` } as CSSProperties;

  const strip = (copy: boolean) =>
    items.map((it) => (
      <li key={`${copy ? "b" : "a"}-${it.id}`} className="film-item" aria-hidden={copy || undefined}>
        <Link href={it.href} tabIndex={copy ? -1 : undefined} className="group block">
          <span className="media film-photo">
            <SmartImage image={it.image} fill sizes="(min-width: 1024px) 200px, 156px" frame={4 / 5} quality={60} alt={copy ? "" : undefined} />
          </span>
          <span className="mt-2 flex items-baseline gap-2 whitespace-nowrap">
            <span className="idx">{it.label}</span>
            <span className="truncate text-caption text-fg-2 transition-colors group-hover:text-fg">{it.title}</span>
          </span>
        </Link>
      </li>
    ));

  return (
    <div
      className="film scrollbar-none"
      data-paused={paused || undefined}
      style={style}
      onTouchStart={hold}
      onTouchEnd={release}
      onTouchCancel={release}
      role="region"
      aria-label={label}
    >
      <ul className="film-track">
        {strip(false)}
        {strip(true)}
      </ul>
    </div>
  );
}
