"use client";

import { useEffect, useId, type CSSProperties } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";
import { ExpandIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { MAX_UPSCALE, naturalRatio } from "@/lib/catalogue";
import { faNum } from "@/lib/fa";
import type { ImageRef } from "@/lib/types";

interface Props {
  images: ImageRef[];
  title: string;
}

/**
 * `sizes` for one photo. The photo column is cols 6–12 of the 12-column grid
 * from 1024px (about 55vw) and the full width below; but a photo is also at
 * most 88svh (75svh below 1024px) × its ratio wide, so tall photos are drawn
 * much narrower than the column. That cap applies when the screen is wider
 * (width/height) than 1.6 × ratio (0.75 × ratio below 1024px), which an
 * aspect-ratio media query can test, so phones and laptops download a file
 * the size of the photo they see, not of the column.
 */
function gallerySizes(image: ImageRef): string {
  const r = naturalRatio(image);
  const mq = (k: number) => `(min-aspect-ratio: ${Math.max(1, Math.round(k * r * 1000))}/1000)`;
  return [
    `(min-width: 1024px) and ${mq(88 / 55)} ${(88 * r).toFixed(1)}vh`,
    "(min-width: 1024px) 55vw",
    `${mq(0.75)} ${(75 * r).toFixed(1)}vh`,
    "100vw",
  ].join(", ");
}

/** Lightbox icons, drawn like SiteIcons (24 viewBox, 1.4 stroke, round). */
const CHEVRON_SVG =
  '<svg aria-hidden="true" class="pswp__icn" viewBox="0 0 24 24" width="24" height="24" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
const CLOSE_SVG =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/** Sizing variables for one photo: its own ratio, and the widest it may be shown. */
function frameVars(image: ImageRef): CSSProperties {
  return {
    "--ar": `${image.width || 4} / ${image.height || 5}`,
    "--arn": naturalRatio(image).toFixed(4),
    "--max-w": `${Math.round((image.width || 1600) * MAX_UPSCALE)}px`,
  } as CSSProperties;
}

/**
 * A work's photos as stacked catalogue plates (spec §5.9), each shown WHOLE:
 * the frame has the photo's own ratio (object-fit contain, never cropped),
 * is never taller than 75svh on phones / 88svh from 1024px, and never wider
 * than 1.5 × the photo's own width (no blurry upscaling). A photo narrower
 * than the column is centred on the ground. Phones: full-bleed.
 * Each photo is a link (a.gallery-link) that opens the PhotoSwipe lightbox
 * (pinch-zoom, swipe, keys) with a Persian «۲ / ۳» counter; the square
 * four-corner badge on the photo says it can be enlarged.
 */
export default function ProjectGallery({ images, title }: Props) {
  const galleryId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const lightbox = new PhotoSwipeLightbox({
      gallery: `#g-${galleryId}`,
      children: "a.gallery-link",
      pswpModule: () => import("photoswipe"),
      showHideAnimationType: "fade",
      bgOpacity: 1,
      arrowPrevTitle: "عکس قبلی",
      arrowNextTitle: "عکس بعدی",
      // The site's line chevron (the next arrow is the same icon, flipped by PhotoSwipe).
      arrowPrevSVG: CHEVRON_SVG,
      arrowNextSVG: CHEVRON_SVG,
      errorMsg: "عکس باز نشد",
      // Replaced below: a counter with Persian digits and a close button with
      // a visible label. No zoom button: a click on the photo zooms in.
      counter: false,
      close: false,
      zoom: false,
    });
    lightbox.on("uiRegister", () => {
      const ui = lightbox.pswp?.ui;
      // «عکس ۲ از ۳». Our own element so PhotoSwipe never rewrites it with
      // Latin digits; it keeps the default counter's class (and so its
      // hiding when there is only one photo).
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
      // «بستن ×»: text and icon (Esc and a tap outside the photo close it too).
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
    lightbox.init();
    return () => lightbox.destroy();
  }, [galleryId]);

  if (images.length === 0) {
    return (
      <div className="grid aspect-[4/3] place-items-center bg-tile px-4 text-center text-small leading-[1.7] text-fg-3">
        هنوز عکسی از این کار نگذاشته‌ام.
      </div>
    );
  }

  const total = images.length;

  return (
    <div id={`g-${galleryId}`} className="grid gap-12 lg:gap-16">
      {images.map((image, i) => {
        const n = i + 1;
        const alt = image.alt?.trim() || `${title}، عکس ${faNum(n)}`;
        // A single photo needs no «عکس ۱ از ۱»; its alt only when it says more than the title.
        const note = image.alt?.trim() && image.alt.trim() !== title.trim() ? image.alt.trim() : "";
        return (
          <figure key={`${image.src}-${i}`} className="-mx-margin sm:mx-0" style={frameVars(image)}>
            {/* From sm the caption lines up with the photo, so this box is the photo's
                width (phones: the photo is full-bleed and the caption keeps the page margin). */}
            <div className="sm:mx-auto sm:w-[min(100%,calc(75svh*var(--arn)),var(--max-w))] lg:w-[min(100%,calc(88svh*var(--arn)),var(--max-w))]">
              <a
                href={image.src}
                data-pswp-width={image.width}
                data-pswp-height={image.height}
                target="_blank"
                rel="noreferrer"
                aria-label={
                  total > 1
                    ? `بزرگ‌نمایی عکس ${faNum(n)} از ${faNum(total)}`
                    : "بزرگ‌نمایی عکس"
                }
                className="gallery-link group/photo relative mx-auto block w-[min(100%,calc(75svh*var(--arn)),var(--max-w))] cursor-zoom-in sm:w-full"
              >
                <span className="media aspect-(--ar) w-full">
                  <SmartImage
                    image={image}
                    alt={alt}
                    fill
                    priority={i === 0}
                    sizes={gallerySizes(image)}
                    className="!object-contain"
                  />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute end-3 bottom-3 grid size-10 place-items-center bg-scrim text-fg transition-colors duration-200 group-hover/photo:text-brass"
                >
                  <ExpandIcon />
                </span>
              </a>
              {(total > 1 || note) && (
                <figcaption className="mt-3 flex items-baseline gap-3 px-margin text-caption leading-[1.7] text-fg-3 sm:px-0">
                  {total > 1 && (
                    <span className="idx shrink-0">
                      عکس {faNum(n)} از {faNum(total)}
                    </span>
                  )}
                  {note && <span className="min-w-0">{note}</span>}
                </figcaption>
              )}
            </div>
          </figure>
        );
      })}
    </div>
  );
}
