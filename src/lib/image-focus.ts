import type { ImageRef } from "./types";

/* Focus point of a photo: the spot the admin marked as most important
   («مهم‌ترین قسمت عکس»). Stored as percentages from the left and the top;
   used as CSS object-position so cropped frames keep that spot in view.
   Shared by the server (validation) and the browser (admin preview, site). */

export type FocusPoint = NonNullable<ImageRef["focus"]>;

/** The centre of the photo: what every frame shows when no point is set. */
export const FOCUS_CENTER: FocusPoint = { x: 50, y: 50 };

const clamp = (n: number) => Math.min(100, Math.max(0, n));
const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Validate a focus point from a request or a stored file: two finite numbers,
 * clamped to 0–100 and rounded to 0.1. Anything else, or the exact centre
 * (which is the default anyway), becomes undefined.
 */
export function sanitizeFocus(value: unknown): FocusPoint | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { x, y } = value as { x?: unknown; y?: unknown };
  if (typeof x !== "number" || typeof y !== "number") return undefined;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  const point = { x: round1(clamp(x)), y: round1(clamp(y)) };
  return point.x === FOCUS_CENTER.x && point.y === FOCUS_CENTER.y ? undefined : point;
}

/** CSS object-position for a photo: its focus point as "x% y%", or "50% 50%". */
export function focusPosition(image?: ImageRef | null): string {
  const point = sanitizeFocus(image?.focus) ?? FOCUS_CENTER;
  return `${point.x}% ${point.y}%`;
}

/** The same photo with its focus point checked (dropped when invalid or centred). */
export function withSafeFocus<T extends ImageRef>(image: T): T {
  if (!("focus" in image)) return image;
  const { focus, ...rest } = image;
  const safe = sanitizeFocus(focus);
  return (safe ? { ...rest, focus: safe } : rest) as T;
}
