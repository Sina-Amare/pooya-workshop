import Image from "next/image";
import type { CSSProperties } from "react";
import { coverSizes, type FrameShape } from "@/lib/catalogue";
import { focusPosition } from "@/lib/image-focus";
import type { ImageRef } from "@/lib/types";

interface Props {
  image: ImageRef;
  /** Real rendered width per breakpoint, e.g. "(min-width: 1024px) 30vw, 50vw". Required in practice. */
  sizes?: string;
  /** Above-the-fold image (home hero, first work photo): preloaded, eager, fetchpriority=high. Everything else is lazy. */
  priority?: boolean;
  /** Override loading behavior (use "eager" for adjacent carousel slides and near-fold plates so photos never flash blank). */
  loading?: "eager" | "lazy";
  /** Fill the parent box (the parent must be `relative` with a size or aspect ratio; the `media` utility does both). Default object-fit: cover. */
  fill?: boolean;
  /**
   * CSS object-position when the frame crops the photo. Default: the photo's
   * focus point set in the admin (image.focus); a photo without one keeps any
   * object-position class in `className` (else the centre).
   */
  position?: string;
  className?: string;
  style?: CSSProperties;
  /** 60, 75 (default) or 85 only (next.config.ts). */
  quality?: 60 | 75 | 85;
  /** Override image.alt (use "" for a decorative duplicate). */
  alt?: string;
  /**
   * With `fill`: the frame's shape (width / height, or { base, lg }) when it
   * differs from the photo's. A photo wider than its frame is drawn wider than
   * the frame, so `sizes` is scaled up to match (coverSizes) and a panorama in
   * a portrait frame stays sharp.
   */
  frame?: FrameShape;
}

/**
 * next/image bound to our ImageRef shape.
 *
 * No blur placeholder and no fade: while the photo loads, its box shows only
 * the flat `tile` colour (#221E1A) behind it, then the photo appears at once.
 * With `fill` the photo covers its frame and keeps the admin's focus point in
 * view; put it inside a `media` frame (tile background, overflow hidden, hover
 * scale) with an aspect ratio so there is no layout shift.
 */
export default function SmartImage({
  image,
  sizes,
  priority,
  loading,
  fill,
  position,
  className,
  style,
  quality,
  alt,
  frame,
}: Props) {
  // Inline only when there is a point to keep in view, so a caller's class
  // (e.g. a portrait's [object-position:50%_22%]) still works for plain photos.
  const objectPosition = position ?? (image.focus ? focusPosition(image) : undefined);
  const eager = Boolean(priority || loading === "eager");
  const common = {
    src: image.src,
    alt: alt ?? image.alt ?? "",
    sizes: fill && frame && sizes ? coverSizes(sizes, image, frame) : sizes,
    quality: quality ?? 75,
    placeholder: "empty" as const,
    style: objectPosition ? { objectPosition, ...style } : style,
    className: `bg-tile ${className ?? ""}`,
    ...(priority
      ? { preload: true, fetchPriority: "high" as const, decoding: "sync" as const }
      : eager
        ? { loading: "eager" as const, decoding: "sync" as const }
        : {}),
  };
  if (fill) {
    return <Image {...common} fill className={`object-cover ${common.className}`} />;
  }
  return <Image {...common} width={image.width} height={image.height} />;
}
