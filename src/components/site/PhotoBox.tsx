import type { CSSProperties } from "react";
import SmartImage from "@/components/site/SmartImage";
import type { ImageRef } from "@/lib/types";

interface Caps {
  /** Max box height below 1024px (any CSS length). Default "75svh". */
  maxH?: string;
  /** Max box height from 1024px. Default "min(80vh, 720px)". */
  maxHLg?: string;
}

/**
 * Inline style for a `photo-box` element showing `image` at its own aspect
 * ratio. Use it when you need your own element (e.g. the gallery <a>):
 *   <a className="photo-box block" style={photoBoxStyle(img)}>…</a>
 */
export function photoBoxStyle(image: Pick<ImageRef, "width" | "height">, caps: Caps = {}) {
  const ar = image.width > 0 && image.height > 0 ? image.width / image.height : 4 / 3;
  return {
    "--ar": ar.toFixed(4),
    ...(caps.maxH ? { "--mh": caps.maxH } : {}),
    ...(caps.maxHLg ? { "--mh-lg": caps.maxHLg } : {}),
  } as CSSProperties;
}

interface Props extends Caps {
  image: ImageRef;
  /** Real rendered width per breakpoint (required: the box is never full 1440px). */
  sizes: string;
  priority?: boolean;
  alt?: string;
  /** Extra classes for the box (radius, margins, max-width…). */
  className?: string;
  /** Extra classes for the <img> (e.g. object-position). */
  imgClassName?: string;
}

/**
 * A photo at its natural aspect ratio, never taller than the screen: the box
 * width is derived from the max height and centred (no letterboxing). The box
 * has its aspect ratio before the photo arrives, so nothing shifts.
 */
export default function PhotoBox({
  image,
  sizes,
  priority,
  alt,
  className,
  imgClassName,
  maxH,
  maxHLg,
}: Props) {
  return (
    <div
      className={`photo-box overflow-hidden ${className ?? ""}`}
      style={photoBoxStyle(image, { maxH, maxHLg })}
    >
      <SmartImage
        image={image}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${imgClassName ?? ""}`}
      />
    </div>
  );
}
