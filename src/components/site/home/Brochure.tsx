"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import SmartImage from "@/components/site/SmartImage";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/site/SiteIcons";
import { faNum } from "@/lib/fa";
import type { ImageRef } from "@/lib/types";

export interface BrochurePage {
  id: string;
  href: string;
  /** Catalogue number, already in Persian digits («۰۱»). */
  number: string;
  title: string;
  category?: string;
  summary?: string;
  specs: { label: string; value: string }[];
  images: ImageRef[];
}

/**
 * «چند نمونه از کارهایم» as an open brochure: a fold down the middle, the
 * photos on one page (one large, up to two details), the spec sheet on the
 * other. «قبلی / بعدی» or a sideways swipe turns the page. All pages sit in
 * one grid cell, so the height never jumps and the next photos are already
 * loaded; only the current page is visible and reachable.
 */
export default function Brochure({ pages }: { pages: BrochurePage[] }) {
  const [at, setAt] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const n = pages.length;
  if (!n) return null;

  const go = (d: number) => setAt((i) => (i + d + n) % n);

  // A horizontal swipe of 50px turns the page. In RTL, swiping left shows the next page.
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="brochure" aria-roledescription="بروشور">
      <div className="grid" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (start.current = null)}>
        {pages.map((p, i) => {
          const on = i === at;
          const [main, ...details] = p.images;
          return (
            <article
              key={p.id}
              aria-hidden={!on}
              inert={!on}
              aria-label={`${faNum(i + 1)} از ${faNum(n)}: ${p.title}`}
              className={`brochure-page [grid-area:1/1] grid content-start lg:grid-cols-2 lg:content-stretch ${on ? "is-on" : ""}`}
            >
              {/* Text page (right in RTL) */}
              <div className="order-2 flex flex-col p-5 sm:p-7 lg:order-1 lg:p-12">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-[clamp(2.75rem,2rem+3vw,4.5rem)] leading-none text-brass">
                    {p.number}
                  </span>
                  {p.category && <span className="text-caption text-fg-3">{p.category}</span>}
                </div>
                <h3 className="mt-6 font-display text-[clamp(1.625rem,1.25rem+1.5vw,2.5rem)] leading-[1.35] text-fg">
                  {p.title}
                </h3>
                {p.summary && <p className="mt-3 max-w-[46ch] text-small leading-[2] text-fg-2">{p.summary}</p>}
                {p.specs.length > 0 && (
                  <dl className="mt-6 text-small">
                    {p.specs.map((s) => (
                      <div key={s.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 py-1.5">
                        <dt className="text-fg-3">{s.label}</dt>
                        <dd className="text-fg">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Link
                  href={p.href}
                  tabIndex={on ? undefined : -1}
                  className="group mt-6 inline-flex min-h-11 items-center gap-2 self-start text-fg underline decoration-hair-strong underline-offset-[0.6em] transition-colors hover:text-brass hover:decoration-brass lg:mt-auto lg:pt-6"
                >
                  دیدن عکس‌های این کار
                  <ArrowForwardIcon size={18} className="text-brass transition-transform group-hover:-translate-x-1" />
                </Link>
              </div>

              {/* Photo page (left in RTL) */}
              <div className="order-1 grid gap-1.5 p-1.5 lg:order-2 lg:gap-2 lg:p-3">
                {main && (
                  <div className="media relative aspect-[4/3] lg:aspect-auto lg:min-h-[26rem] lg:flex-1">
                    <SmartImage image={main} fill sizes="(min-width: 1024px) 46vw, 100vw" frame={4 / 3} />
                  </div>
                )}
                {details.length > 0 && (
                  <div className={`hidden gap-1.5 lg:grid lg:gap-2 ${details.length > 1 ? "grid-cols-2" : ""}`}>
                    {details.slice(0, 2).map((img, k) => (
                      <div key={k} className="media relative aspect-[16/10]">
                        <SmartImage image={img} fill alt="" sizes="(min-width: 1024px) 23vw, 50vw" frame={16 / 10} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {n > 1 && (
        <div className="flex items-center justify-between gap-4 px-5 pb-3 sm:px-7 lg:px-12">
          <button type="button" onClick={() => go(-1)} className="brochure-btn" aria-label="کار قبلی">
            <ArrowBackIcon size={20} />
            <span className="hidden sm:inline">قبلی</span>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-caption text-fg-2" aria-live="polite">
              {faNum(at + 1)} / {faNum(n)}
            </span>
            <span aria-hidden="true" className="flex gap-1.5">
              {pages.map((p, i) => (
                <span key={p.id} className={`h-0.5 w-5 transition-colors ${i === at ? "bg-brass" : "bg-hair-strong"}`} />
              ))}
            </span>
          </div>
          <button type="button" onClick={() => go(1)} className="brochure-btn" aria-label="کار بعدی">
            <span className="hidden sm:inline">بعدی</span>
            <ArrowForwardIcon size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
