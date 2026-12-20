import type { CSSProperties } from "react";
import { faIndex, faNum } from "./fa";
import type { ImageRef, Project, SiteContent } from "./types";

/* The catalogue: every work has ONE stable number, its position in the
   admin's order of works (content.projects, 1-based). It is shown the same
   everywhere the work appears (cards, the home selection, related works,
   the work page «شماره ۱۷ از ۲۳»), never a per-list index.
   Also: how a photo of ANY shape is framed as a catalogue plate. */

type WorksList = Pick<SiteContent, "projects"> | Project[];

const worksOf = (works: WorksList): Project[] => (Array.isArray(works) ? works : works.projects);

/** A work's catalogue number (1-based position in content.projects), or 0 when it is not in the list. */
export function catalogueNumber(works: WorksList, projectId: string): number {
  return worksOf(works).findIndex((p) => p.id === projectId) + 1;
}

/** Number of works in the catalogue. */
export function catalogueTotal(works: WorksList): number {
  return worksOf(works).length;
}

/** The number as printed on a plate: «۰۱» … «۲۳» (two digits, Persian). Empty for 0. */
export function catalogueLabel(n: number): string {
  return n > 0 ? faIndex(n) : "";
}

/** «شماره ۱۷ از ۲۳» for the work page. */
export function catalogueLine(n: number, total: number): string {
  return `شماره ${faNum(n)} از ${faNum(total)}`;
}

/** A plate never shows a photo wider than 4:3 or taller than 3:5 (it crops with the focus point). */
export const PLATE_MIN_RATIO = 3 / 5;
export const PLATE_MAX_RATIO = 4 / 3;

/** Photos are not shown wider than this many times their own pixel width (no blurry upscaling). */
export const MAX_UPSCALE = 1.15;

/** The photo's own width / height (4:5 when unknown). */
export function naturalRatio(image?: ImageRef | null): number {
  const w = image?.width || 4;
  const h = image?.height || 5;
  return w / h;
}

/** width / height clamped to the plate range (4:3 landscape … 3:5 portrait), or a custom range. */
export function plateRatio(
  image?: ImageRef | null,
  min = PLATE_MIN_RATIO,
  max = PLATE_MAX_RATIO,
): number {
  return Math.min(max, Math.max(min, naturalRatio(image)));
}

/**
 * CSS variables for a plate frame:
 * --plate     clamped ratio as a number (use `aspect-(--plate)`)
 * --nat       the photo's own ratio as a number
 * --max-w     the widest the photo may be shown (natural width × 1.5, in px)
 */
export function plateVars(image?: ImageRef | null): CSSProperties {
  return {
    "--plate": plateRatio(image).toFixed(4),
    "--nat": naturalRatio(image).toFixed(4),
    "--max-w": `${Math.round((image?.width || 1600) * MAX_UPSCALE)}px`,
  } as CSSProperties;
}

/** A frame's shape (width / height): one number, or one below 1024px and one from 1024px. */
export type FrameShape = number | { base: number; lg: number };

/**
 * `sizes` for a photo that COVERS a frame of another shape. A photo wider than
 * its frame is drawn wider than the frame (its height fills the frame and the
 * sides are cropped off), so the file has to be (photo ratio ÷ frame ratio) ×
 * the frame's width; sized for the frame alone, a 3:1 panorama in a 4:5 plate
 * would be blown up almost 4× and look blurry. Every width in `sizes` is
 * scaled by that factor; entries with a (min-width: 1024px) condition use the
 * `lg` shape. A photo taller than its frame needs only the frame's width.
 */
export function coverSizes(sizes: string, image: ImageRef | null | undefined, frame: FrameShape): string {
  const r = naturalRatio(image);
  return sizes
    .split(",")
    .map((part) => {
      const entry = part.trim();
      const isLg = /min-width:\s*(1024px|64rem)/.test(entry);
      const c = typeof frame === "number" ? frame : isLg ? frame.lg : frame.base;
      const k = r / c;
      if (!(k > 1.02)) return entry;
      return entry.replace(/(\d+(?:\.\d+)?)(vw|vh|px)$/, (_, n: string, unit: string) => `${Number((Number(n) * k).toFixed(1))}${unit}`);
    })
    .join(", ");
}
