"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";
import { ArrowBackIcon, ArrowForwardIcon, ExpandIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { faNum } from "@/lib/fa";
import type { ImageRef } from "@/lib/types";

interface Props {
  images: ImageRef[];
  title: string;
}

const CHEVRON_SVG =
  '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="24" height="24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const CLOSE_SVG =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/**
 * Steady uncropped dark-gallery stage:
 * - Fixed gallery frame (4:5 on phone, square capped at 74svh on desktop) with
 *   pure object-contain so 100% of every photo shows cleanly with ZERO jumping
 *   when flipping between portrait and landscape photos.
 * - Zero container remount, zero hover scale, zero object-fit toggle during fade.
 * - Sharp quality=85 decoding + square thumbnails + PhotoSwipe zoom lightbox.
 */
export default function ProjectGallery({ images, title }: Props) {
  const galleryId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [active, setActive] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const lightboxRef = useRef<PhotoSwipeLightbox | null>(null);
  const total = images.length;
  const safeActive = total > 0 ? Math.min(active, total - 1) : 0;

  useEffect(() => {
    setActive(0);
  }, [images]);

  useEffect(() => {
    if (total === 0) return;
    const lightbox = new PhotoSwipeLightbox({
      gallery: `#g-${galleryId}`,
      children: "a.gallery-link",
      pswpModule: () => import("photoswipe"),
      showHideAnimationType: "fade",
      showAnimationDuration: 180,
      hideAnimationDuration: 160,
      bgOpacity: 0.97,
      arrowPrevTitle: "عکس قبلی",
      arrowNextTitle: "عکس بعدی",
      arrowPrevSVG: CHEVRON_SVG,
      arrowNextSVG: CHEVRON_SVG,
      errorMsg: "عکس باز نشد",
      counter: false,
      close: false,
      zoom: false,
    });
    lightbox.on("uiRegister", () => {
      const ui = lightbox.pswp?.ui;
      ui?.registerElement({
        name: "faCounter",
        className: "pswp__counter",
        appendTo: "bar",
        order: 5,
        onInit: (el, pswp) => {
          const update = () => {
            el.textContent = `عکس ${faNum(pswp.currIndex + 1)} از ${faNum(pswp.getNumItems())}`;
          };
          pswp.on("change", update);
          update();
        },
      });
      ui?.registerElement({
        name: "faClose",
        className: "pswp__button--close-text",
        isButton: true,
        appendTo: "bar",
        order: 20,
        html: `بستن${CLOSE_SVG}`,
        onClick: "close",
      });
    });
    lightbox.on("change", () => {
      const idx = lightbox.pswp?.currIndex;
      if (typeof idx === "number") setActive(idx);
    });
    lightbox.init();
    lightboxRef.current = lightbox;
    return () => {
      lightboxRef.current = null;
      lightbox.destroy();
    };
  }, [galleryId, total]);

  if (total === 0) {
    return (
      <div className="grid aspect-square place-items-center bg-tile px-4 text-center text-small text-fg-3">
        فعلاً عکسی برای این نمونه نیست.
      </div>
    );
  }

  const go = (delta: number) => {
    setActive((i) => (i + delta + total) % total);
  };
  const jumpTo = (idx: number) => {
    if (idx === safeActive) return;
    setActive(idx);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (total <= 1 || e.pointerType === "mouse") return;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
      go(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div id={`g-${galleryId}`} className="space-y-3">
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
        className="relative mx-auto aspect-square w-full max-h-[58svh] overflow-hidden rounded-[3px] bg-ground-deep sm:max-h-[70svh]"
      >
        {images.map((image, i) => {
          const isCurrent = i === safeActive;
          const n = i + 1;
          const alt = image.alt?.trim() || `${title}، عکس ${faNum(n)}`;
          return (
            <a
              key={`${image.src}-${i}`}
              href={image.src}
              data-pswp-width={image.width}
              data-pswp-height={image.height}
              target="_blank"
              rel="noreferrer"
              tabIndex={isCurrent ? undefined : -1}
              aria-hidden={!isCurrent}
              aria-label={
                total > 1
                  ? `بزرگ‌نمایی عکس ${faNum(n)} از ${faNum(total)}`
                  : "بزرگ‌نمایی عکس"
              }
              className={`gallery-link absolute inset-0 block h-full w-full cursor-zoom-in transition-opacity duration-300 ease-atelier ${
                isCurrent ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              <SmartImage
                image={image}
                alt={alt}
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "eager"}
                quality={85}
                sizes="(min-width: 1024px) 58vw, 94vw"
                className="!object-contain bg-ground-deep"
              />
            </a>
          );
        })}
      </div>

      {/* Controls immediately below the photo so prev/next never push the image off-screen */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hair pt-2.5">
        {total > 1 ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="عکس قبلی"
              className="inline-flex min-h-11 items-center gap-1 px-2 font-display text-small text-fg transition-colors hover:text-brass active:text-brass"
            >
              <ArrowBackIcon size={17} />
              <span>قبلی</span>
            </button>
            <span aria-live="polite" className="min-w-[3.5rem] text-center font-display text-caption text-fg-2 tabular-nums">
              {faNum(safeActive + 1)} از {faNum(total)}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="عکس بعدی"
              className="inline-flex min-h-11 items-center gap-1 px-2 font-display text-small text-fg transition-colors hover:text-brass active:text-brass"
            >
              <span>بعدی</span>
              <ArrowForwardIcon size={17} />
            </button>
          </div>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={() => lightboxRef.current?.loadAndOpen(safeActive)}
          className="btn min-h-11 px-4 text-caption"
        >
          <ExpandIcon size={14} />
          <span>بزرگ‌نمایی</span>
        </button>
      </div>

      {total > 1 && (
        <div role="group" aria-label="انتخاب عکس" className="scrollbar-none flex items-center gap-2.5 overflow-x-auto py-0.5">
          {images.map((image, i) => {
            const isCurrent = i === safeActive;
            return (
              <button
                key={`${image.src}-rail-${i}`}
                type="button"
                onClick={() => jumpTo(i)}
                aria-pressed={isCurrent}
                aria-label={`عکس ${faNum(i + 1)} از ${faNum(total)}`}
                className="flex flex-col gap-1.5"
              >
                <span
                  className={`relative block aspect-square w-16 overflow-hidden rounded-[2px] bg-tile transition-opacity duration-250 sm:w-18 ${
                    isCurrent ? "opacity-100" : "opacity-50 hover:opacity-90"
                  }`}
                >
                  <SmartImage image={image} fill loading="eager" sizes="72px" frame={1} alt="" quality={60} />
                </span>
                <span className={`h-[2px] w-full ${isCurrent ? "bg-brass" : "bg-transparent"}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
