import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import SmartImage from "@/components/site/SmartImage";
import { type FrameShape } from "@/lib/catalogue";
import { faIndex } from "@/lib/fa";
import { projectHref } from "@/lib/routes";
import type { Category, ImageRef, Project } from "@/lib/types";

/** Default `sizes` (works gallery): 3 columns at lg, 2 below. Pass the real one per placement (spec §7). */
export const PROJECT_CARD_SIZES = "(min-width: 1024px) 30vw, 50vw";

/**
 * Frame shapes (spec §7):
 * - "natural":  the photo's own ratio (pair, trio, feature).
 * - "portrait": 4:5 crop (related cards, thumbs, the mobile works gallery).
 * - "tall":     3:5 crop (diptych on phones; add lg classes via frameClassName).
 * - "gallery":  4:5 below lg, natural clamped to 4:3…2:3 at lg (works page).
 * Every frame also gets CSS variables for custom shapes in frameClassName:
 * --ar ("w / h"), --arn (w/h as a number), --arc (w/h clamped to 0.667–1.333).
 */
export type CardFrame = "natural" | "portrait" | "tall" | "gallery";

const FRAME_CLASS: Record<CardFrame, string> = {
  natural: "aspect-(--ar)",
  portrait: "aspect-[4/5]",
  tall: "aspect-[3/5]",
  gallery: "aspect-[4/5] lg:aspect-(--arc)",
};

/** The shape (width / height) each frame crops the photo to, for its `sizes` (coverSizes). */
function defaultShape(frame: CardFrame, image?: ImageRef | null): FrameShape | undefined {
  if (frame === "portrait") return 4 / 5;
  if (frame === "tall") return 3 / 5;
  if (frame === "gallery") {
    const n = (image?.width || 4) / (image?.height || 5);
    return { base: 4 / 5, lg: Math.min(1.333, Math.max(0.667, n)) };
  }
  return undefined; // natural: the photo's own shape
}

/** CSS variables describing a photo's ratio, for frames sized from it. */
export function ratioVars(image?: ImageRef | null): CSSProperties {
  const w = image?.width || 4;
  const h = image?.height || 5;
  const n = w / h;
  return {
    "--ar": `${w} / ${h}`,
    "--arn": n.toFixed(4),
    "--arc": Math.min(1.333, Math.max(0.667, n)).toFixed(4),
  } as CSSProperties;
}

/** «۰۱»: a work's position in the full list, 12px brass, raised .25em (decorative: aria-hidden). */
export function WorkIndex({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`idx me-[0.6em] align-[0.25em] ${className ?? ""}`}>
      {faIndex(n)}
    </span>
  );
}

/** Materials as one quiet line: «ام‌دی‌اف مات · صفحه چوبی» (13px fg-3, dots in hair-strong). */
export function MaterialsLine({ items, className }: { items: string[]; className?: string }) {
  const list = items.filter(Boolean);
  if (list.length === 0) return null;
  return (
    <p className={`text-caption leading-[1.7] text-fg-3 ${className ?? ""}`}>
      {/* Each item (with the dot after it) wraps as one unit, so a narrow
          label never splits «ام‌دی‌اف / کرم»; a line can end on a dot, never start with one. */}
      {list.map((m, i) => (
        <span key={`${m}-${i}`} className="inline-block">
          {m}
          {i < list.length - 1 && (
            <>
              <span aria-hidden="true" className="sep">
                ·
              </span>
              <span className="sr-only">، </span>
            </>
          )}
        </span>
      ))}
    </p>
  );
}

interface CaptionProps {
  title: string;
  /** 1-based position in the full works list → «۰۱». Omit to hide. */
  index?: number;
  /** Second line (materials, or the category name). */
  meta?: string[];
  /**
   * "card" 21 → 26px (default), "compact" 19px below lg (2-column works
   * gallery), "diptych" 20px below lg, "feature" Markazi title 28 → 44px.
   */
  size?: "card" | "compact" | "diptych" | "feature";
  /** Feature only: the work's summary as a Markazi lead paragraph in fg-2 (max 32ch). */
  description?: string;
  /** Heading element. Default "h3" (the works test reads `main a.group h3`). */
  as?: "h2" | "h3" | "p";
  className?: string;
  /** Extra content after the materials (e.g. «دیدن کار ←» in the feature). */
  children?: ReactNode;
}

const TITLE_SIZE: Record<NonNullable<CaptionProps["size"]>, string> = {
  card: "type-card",
  compact: "type-card max-lg:text-[1.1875rem]",
  diptych: "type-card max-lg:text-[1.25rem]",
  feature: "type-card lg:type-title",
};

/**
 * The "wall label" under a photo (spec §5.5): «۰۱» + the title in Markazi
 * (with the underline reveal on the parent link's hover), then the materials.
 * Use it inside a link (`a.group`); ProjectCard does.
 */
export function WorkCaption({
  title,
  index,
  meta,
  size = "card",
  description,
  as: Title = "h3",
  className,
  children,
}: CaptionProps) {
  return (
    <div className={`mt-4 ${className ?? ""}`}>
      <Title className={`${TITLE_SIZE[size]} text-fg`}>
        {index ? <WorkIndex n={index} /> : null}
        <span className="u-reveal">{title}</span>
      </Title>
      {description && (
        <p className="type-lead mt-4 max-w-[32ch] text-fg-2">{description}</p>
      )}
      {meta && meta.length > 0 && (
        <MaterialsLine items={meta} className={size === "feature" ? "mt-4" : "mt-1"} />
      )}
      {children}
    </div>
  );
}

interface Props {
  project: Project;
  /** 1-based position of the work in the full list (content.projects order) → «۰۱». Omit to hide. */
  index?: number;
  /** Real rendered width per breakpoint (spec §7 table). Default PROJECT_CARD_SIZES. */
  sizes?: string;
  /** Above the fold: preload + fetchpriority=high. */
  priority?: boolean;
  /** Frame shape. Default "portrait" (4:5). */
  frame?: CardFrame;
  /** Title size, see WorkCaption. Default "card". */
  size?: CaptionProps["size"];
  /**
   * Second caption line. "materials" (default; falls back to the category),
   * "category", "catalogue" (the catalogue plate: category · materials) or "none".
   */
  meta?: "materials" | "category" | "catalogue" | "none";
  /** Used for meta="category" / "catalogue" and the no-materials fallback. */
  category?: Category;
  /** object-position override (default: the photo's focus point). */
  position?: string;
  /** On the <a> (e.g. "is-even translate-y-16 lg:translate-y-0"). */
  className?: string;
  /** On the <a> (e.g. { order: 3 }). */
  style?: CSSProperties;
  /** Extra classes on the frame (e.g. "lg:aspect-auto lg:h-[min(88svh,62vw)]"). */
  frameClassName?: string;
  /** The frame's real shape when frameClassName changes it (for the photo's `sizes`; see coverSizes). */
  frameShape?: FrameShape;
  /** Extra classes on the caption (e.g. diptych padding "ps-margin pe-3"). */
  captionClassName?: string;
}

/**
 * A work: one link (a single tab stop, `a.group`), the photo in a `media`
 * frame (tile behind it, 1.03 hover scale), then the wall-label caption.
 */
export default function ProjectCard({
  project,
  index,
  sizes,
  priority,
  frame = "portrait",
  size = "card",
  meta = "materials",
  category,
  position,
  className,
  style,
  frameClassName,
  frameShape,
  captionClassName,
}: Props) {
  const cover = project.images[0];
  const materials = project.materials?.filter(Boolean) ?? [];
  const second =
    meta === "none"
      ? []
      : meta === "catalogue"
        ? [category?.title ?? "", ...materials].filter(Boolean)
        : meta === "category"
          ? category
            ? [category.title]
            : []
          : materials.length > 0
            ? materials
            : category
              ? [category.title]
              : [];
  return (
    <Link href={projectHref(project.slug)} className={`group block ${className ?? ""}`} style={style}>
      <span
        className={`media ${FRAME_CLASS[frame]} ${frameClassName ?? ""}`}
        style={ratioVars(cover)}
      >
        {cover ? (
          <SmartImage
            image={cover}
            fill
            priority={priority}
            sizes={sizes ?? PROJECT_CARD_SIZES}
            position={position}
            frame={frameShape ?? defaultShape(frame, cover)}
          />
        ) : (
          <span className="grid h-full place-items-center text-caption text-fg-3">بدون عکس</span>
        )}
      </span>
      <WorkCaption
        title={project.title}
        index={index}
        meta={second}
        size={size}
        className={captionClassName}
      />
    </Link>
  );
}
