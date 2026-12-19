import Image from "next/image";
import type { CSSProperties } from "react";
import type { ImageRef } from "@/lib/types";

interface Props {
  image: ImageRef;
  /** Real rendered width per breakpoint, e.g. "(min-width: 1024px) 270px, 47vw". */
  sizes?: string;
  /** Above-the-fold image: load eagerly and preload it. Everything else is lazy. */
  priority?: boolean;
  /** Fill the parent box (the parent must be `relative` and have a size/aspect). */
  fill?: boolean;
  className?: string;
  style?: CSSProperties;
  quality?: number;
  alt?: string;
}

/**
 * next/image bound to our ImageRef shape.
 *
 * No blur placeholder and no fade: while the photo loads, its box shows only
 * the flat tile colour (#EAE8E2), then the photo appears at once.
 */
export default function SmartImage({
  image,
  sizes,
  priority,
  fill,
  className,
  style,
  quality,
  alt,
}: Props) {
  const common = {
    src: image.src,
    alt: alt ?? image.alt ?? "",
    sizes,
    quality,
    style,
    className: `bg-tile ${className ?? ""}`,
    ...(priority ? { preload: true } : {}),
  };
  if (fill) {
    return <Image {...common} fill />;
  }
  return <Image {...common} width={image.width} height={image.height} />;
}
