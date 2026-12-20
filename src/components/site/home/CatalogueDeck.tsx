"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { faNum } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { ImageRef } from "@/lib/types";

export interface DeckItem {
  id: string;
  href: string;
  number: string;
  title: string;
  category?: string;
  categorySlug?: string;
  summary?: string;
  materials: string[];
  images: ImageRef[];
}

/**
 * Open Dark-Paper Monograph Brochure («کاتالوگ گلاسه»):
 * - Square-balanced right photo leaf matching Pooya's actual portrait/square photos
 *   (minimal crop, zero blurry upscaling, zero hover scale or 3D rotateY blur).
 * - All slide covers stay mounted and crossfade smoothly via pure opacity so
 *   flipping pages is instant with zero blank frame or layout bounce.
 * - Left leaf keeps concise info, clickable category/material links, and clean
 *   prev/next folio controls.
 */
export default function CatalogueDeck({ items }: { items: DeckItem[] }) {
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [turnKey, setTurnKey] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const total = items.length;
  const current = items[at] ?? items[0];

  const go = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setDir(delta >= 0 ? "next" : "prev");
      setAt((i) => (i + delta + total) % total);
      setTurnKey((k) => k + 1);
    },
    [total],
  );

  const jumpTo = useCallback(
    (index: number) => {
      if (index === at || index < 0 || index >= total) return;
      setDir(index > at ? "next" : "prev");
      setAt(index);
      setTurnKey((k) => k + 1);
    },
    [at, total],
  );

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !bookRef.current) return;
    const rect = bookRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      bookRef.current?.style.setProperty("--gloss-x", `${x.toFixed(1)}%`);
      bookRef.current?.style.setProperty("--gloss-y", `${y.toFixed(1)}%`);
    });
  };

  const onDown = (e: PointerEvent) => {
    if (total <= 1 || e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };

  const onUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
      go(dx < 0 ? 1 : -1);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(-1);
    }
  };

  if (total === 0 || !current) return null;

  const photoCount = current.images.length;

  return (
    <div
      aria-roledescription="کاتالوگ"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={() => (swipe.current = null)}
      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-brass/50 focus-visible:rounded-[3px]"
    >
      <div className="mb-6 flex items-baseline justify-between gap-4 lg:mb-8">
        <h2 id="deck-title" className="type-display text-fg">
          چند نمونه‌کار
        </h2>
        <span className="font-display text-caption text-fg-3 tabular-nums">
          {faNum(at + 1)} از {faNum(total)}
        </span>
      </div>

      {/* Open coated-paper brochure spread */}
      <div className="brochure-stage px-1 sm:px-2">
        <div ref={bookRef} onPointerMove={onPointerMove} className="brochure-book">
          <div aria-hidden="true" className="brochure-sheen" />
          <div
            aria-hidden="true"
            className="spine-crease pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-12 -translate-x-1/2 lg:block"
          />

          <article className="grid grid-cols-1 lg:grid-cols-12">
            {/* Right leaf (RTL): Stable square photo stack + controls right underneath (zero scroll!) */}
            <div className="flex flex-col bg-ground-deep lg:col-span-6">
              <Link
                href={current.href}
                className="group relative block aspect-square w-full max-h-[54svh] overflow-hidden lg:max-h-[34rem] lg:flex-1"
              >
                {items.map((item, idx) => {
                  const active = idx === at;
                  const cover = item.images[0];
                  if (!cover) return null;
                  return (
                    <span
                      key={item.id}
                      aria-hidden={!active}
                      className={`absolute inset-0 block transition-opacity duration-350 ease-atelier ${
                        active ? "z-[2] opacity-100" : "pointer-events-none z-0 opacity-0"
                      }`}
                    >
                      <SmartImage
                        image={cover}
                        fill
                        priority={idx === 0}
                        loading={idx === 0 ? undefined : "eager"}
                        sizes="(min-width: 1024px) 540px, 92vw"
                        quality={75}
                        alt={active ? cover.alt || item.title : ""}
                        className="!object-contain bg-ground-deep p-2 sm:p-4 lg:p-6"
                      />
                    </span>
                  );
                })}
                {turnKey > 0 && (
                  <span
                    key={turnKey}
                    aria-hidden="true"
                    className="plate-photo gloss-sheen-sweep pointer-events-none absolute inset-0 z-[4] !bg-transparent"
                  />
                )}
              </Link>

              {/* Controls sit directly below the photo so prev/next never scroll the photo off-screen */}
              {total > 1 && (
                <div className="flex items-center justify-between gap-2 border-t border-hair bg-ground-deep px-3 py-1 sm:px-5">
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="صفحه‌ی قبلی"
                    className="inline-flex min-h-11 items-center gap-1.5 px-2 font-display text-small text-fg transition-colors hover:text-brass active:text-brass"
                  >
                    <ArrowBackIcon size={17} />
                    <span>قبلی</span>
                  </button>

                  <span className="flex items-center">
                    {items.map((item, i) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => jumpTo(i)}
                        aria-label={`صفحه‌ی ${faNum(i + 1)}`}
                        aria-current={i === at ? "true" : undefined}
                        className="flex min-h-11 min-w-[26px] items-center justify-center px-1"
                      >
                        <span
                          className={`block h-[2px] transition-all duration-300 ${
                            i === at ? "w-6 bg-brass" : "w-3 bg-hair-strong hover:bg-fg-3"
                          }`}
                        />
                      </button>
                    ))}
                  </span>

                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="صفحه‌ی بعدی"
                    className="inline-flex min-h-11 items-center gap-1.5 px-2 font-display text-small text-fg transition-colors hover:text-brass active:text-brass"
                  >
                    <span>بعدی</span>
                    <ArrowForwardIcon size={17} />
                  </button>
                </div>
              )}
            </div>

            {/* Left leaf (RTL): Clean compact monograph info */}
            <div className="flex flex-col justify-between gap-5 border-t border-hair bg-raised p-5 sm:p-8 lg:col-span-6 lg:border-t-0 lg:p-11">
              <div className="flex items-center justify-between gap-4 border-b border-hair pb-3">
                <span className="font-display text-[1.9rem] font-light leading-none text-brass tabular-nums lg:text-[2.6rem]">
                  {current.number}
                </span>
                {current.category &&
                  (current.categorySlug ? (
                    <Link
                      href={categoryHref(current.categorySlug)}
                      className="font-display inline-flex min-h-10 items-center text-caption text-fg-2 transition-colors hover:text-brass"
                    >
                      <span className="u-reveal">{current.category}</span>
                    </Link>
                  ) : (
                    <span className="font-display text-caption text-fg-3">{current.category}</span>
                  ))}
              </div>

              <div
                key={`${current.id}-${turnKey}`}
                className={`my-auto py-1 ${
                  turnKey > 0 ? (dir === "next" ? "leaf-turn-next" : "leaf-turn-prev") : ""
                }`}
              >
                <h3 className="type-title text-fg">
                  <Link href={current.href} className="u-reveal">
                    {current.title}
                  </Link>
                </h3>
                {current.summary && (
                  <p className="type-small mt-2.5 max-w-[40ch] text-fg-2">{current.summary}</p>
                )}
                {current.materials.length > 0 && (
                  <dl className="mt-4 border-t border-hair pt-3 text-caption">
                    <div className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3">
                      <dt className="flex items-center text-fg-3">متریال</dt>
                      <dd className="flex flex-wrap items-center gap-x-2 gap-y-0 text-fg">
                        {current.materials.map((m, idx) => (
                          <span key={m} className="inline-flex items-center">
                            <Link
                              href={`/works?q=${encodeURIComponent(m)}`}
                              className="inline-flex min-h-10 items-center text-fg transition-colors hover:text-brass"
                            >
                              <span className="u-reveal">{m}</span>
                            </Link>
                            {idx < current.materials.length - 1 && (
                              <span aria-hidden="true" className="ms-2 text-hair-strong">
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>
                )}

                <div className="mt-5">
                  <Link href={current.href} className="arrow-link text-fg">
                    <span>
                      {photoCount > 1
                        ? `دیدن ${faNum(photoCount)} عکس و جزئیات`
                        : "دیدن جزئیات"}
                    </span>
                    <ArrowForwardIcon size={17} />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      {/* Sharp square contact-sheet thumbnail strip underneath */}
      {total > 1 && (
        <div
          role="group"
          aria-label="صفحه‌های کاتالوگ"
          className="scrollbar-none mt-6 flex gap-3 overflow-x-auto px-1 py-1 sm:grid sm:grid-cols-6 sm:gap-3.5 sm:overflow-visible sm:px-2"
        >
          {items.map((item, i) => {
            const active = i === at;
            const thumb = item.images[0];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(i)}
                aria-pressed={active}
                aria-label={`${faNum(i + 1)}: ${item.title}`}
                className="group/thumb flex w-20 shrink-0 flex-col gap-2 text-start sm:w-auto"
              >
                <span
                  className={`relative block aspect-square w-full overflow-hidden rounded-[2px] bg-tile transition-opacity duration-300 ${
                    active ? "opacity-100" : "opacity-50 hover:opacity-90"
                  }`}
                >
                  {thumb && (
                    <SmartImage
                      image={thumb}
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 190px, (min-width: 640px) 15vw, 80px"
                      frame={1}
                      alt=""
                      quality={60}
                    />
                  )}
                </span>
                <span
                  className={`h-[2px] w-full transition-colors duration-300 ${
                    active ? "bg-brass" : "bg-transparent group-hover/thumb:bg-hair-strong"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
