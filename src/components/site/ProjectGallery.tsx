"use client";

import { useEffect, useId } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";
import { photoBoxStyle } from "@/components/site/PhotoBox";
import SmartImage from "@/components/site/SmartImage";
import { faNum } from "@/lib/fa";
import type { ImageRef } from "@/lib/types";

interface Props {
  images: ImageRef[];
  title: string;
}

/** Real rendered widths: the gallery column is at most ~720px wide from 1024px. */
const SIZES_FULL = "(min-width: 1024px) 720px, 100vw";
const SIZES_HALF = "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw";

/**
 * A work's photos, each at its own aspect ratio and never taller than the
 * screen (75svh on phones, min(80vh, 720px) from 1024px; portrait photos at
 * most 560px wide on desktop). Full-bleed on phones. The first photo is
 * full column width; from three photos on, the rest sit in two columns.
 * Tapping a photo opens the PhotoSwipe lightbox (pinch-zoom, swipe, keys).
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
      closeTitle: "بستن",
      zoomTitle: "بزرگ‌نمایی",
      arrowPrevTitle: "عکس قبلی",
      arrowNextTitle: "عکس بعدی",
      errorMsg: "عکس باز نشد",
      // Replaced below by a counter with Persian digits.
      counter: false,
    });
    // «۲ / ۳» counter. Registered as our own element so PhotoSwipe never
    // rewrites it with Latin digits; it keeps the default counter's class
    // (and so its styling, and its hiding when there is only one photo).
    lightbox.on("uiRegister", () => {
      lightbox.pswp?.ui?.registerElement({
        name: "faCounter",
        className: "pswp__counter",
        appendTo: "bar",
        order: 5,
        onInit: (el, pswp) => {
          const update = () => {
            el.textContent = `${faNum(pswp.currIndex + 1)} / ${faNum(pswp.getNumItems())}`;
          };
          pswp.on("change", update);
          update();
        },
      });
    });
    lightbox.init();
    return () => lightbox.destroy();
  }, [galleryId]);

  if (images.length === 0) {
    return (
      <div className="type-small grid aspect-[4/3] place-items-center rounded-img bg-tile px-4 text-center text-ink-2">
        هنوز عکسی از این کار نگذاشته‌ام.
      </div>
    );
  }

  const total = images.length;
  const [first, ...rest] = images;
  const twoCols = rest.length >= 2;

  const renderItem = (image: ImageRef, i: number, sizes: string) => {
    const n = i + 1;
    const portrait = image.height > image.width;
    const extra = image.alt && image.alt.trim() !== title.trim() ? image.alt : "";
    // A single photo needs no «عکس ۱ از ۱»; the title is right beside it.
    const caption = total > 1 ? [`عکس ${faNum(n)} از ${faNum(total)}`, extra].filter(Boolean).join(" · ") : "";
    return (
      <figure
        key={`${image.src}-${i}`}
        // Same width as the photo box inside, so the caption lines up with the photo.
        className={`mx-auto w-[min(100%,calc(var(--mh,75svh)*var(--ar)))] min-w-0 lg:w-[min(100%,calc(var(--mh-lg,min(80vh,720px))*var(--ar)))] ${
          portrait ? "lg:max-w-[560px]" : ""
        }`}
        style={photoBoxStyle(image)}
      >
        <a
          href={image.src}
          data-pswp-width={image.width}
          data-pswp-height={image.height}
          target="_blank"
          rel="noreferrer"
          className="gallery-link photo-box block overflow-hidden sm:rounded-img"
          aria-label={
            total > 1
              ? `دیدن عکس ${faNum(n)} از ${faNum(total)} در اندازه بزرگ`
              : "دیدن عکس در اندازه بزرگ"
          }
        >
          <SmartImage
            image={image}
            alt={image.alt || `${title}، عکس ${faNum(n)}`}
            fill
            priority={i === 0}
            sizes={sizes}
            className="object-cover"
          />
        </a>
        {caption && <figcaption className="type-small mt-2 px-4 text-ink-2 sm:px-0">{caption}</figcaption>}
      </figure>
    );
  };

  return (
    <div id={`g-${galleryId}`} className="-mx-4 grid gap-y-6 sm:mx-0 lg:gap-y-8">
      {renderItem(first, 0, SIZES_FULL)}
      {rest.length > 0 &&
        (twoCols ? (
          <div className="grid items-start gap-y-6 sm:grid-cols-2 sm:gap-x-3 lg:gap-x-4 lg:gap-y-8">
            {rest.map((image, i) => renderItem(image, i + 1, SIZES_HALF))}
          </div>
        ) : (
          rest.map((image, i) => renderItem(image, i + 1, SIZES_FULL))
        ))}
    </div>
  );
}
