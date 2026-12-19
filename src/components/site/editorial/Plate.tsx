import Link from "next/link";
import type { CSSProperties } from "react";
import { WorkCaption } from "@/components/site/ProjectCard";
import SmartImage from "@/components/site/SmartImage";
import { plateRatio, plateVars, type FrameShape } from "@/lib/catalogue";
import { projectHref } from "@/lib/routes";
import type { Category, Project } from "@/lib/types";

/**
 * Frame shapes for a catalogue plate:
 * - "plate":    the photo's own ratio clamped to 4:3 … 3:5 (cover + focus
 *               point), never wider than 1.5 × the photo's own width.
 * - "portrait": a uniform 4:5 crop (rows of equal cards, e.g. the 404).
 * - "diptych":  3:5 on phones; at lg the frame is as tall as min(88svh, 62vw).
 * No frame is ever taller than 88svh (a frame that would be gets narrower).
 */
export type PlateFrame = "plate" | "portrait" | "diptych";

const FRAME: Record<PlateFrame, string> = {
  plate: "aspect-(--plate) max-h-[88svh] max-w-(--max-w)",
  portrait: "aspect-[4/5] max-h-[88svh]",
  // 3:5 of a half-screen column (50vw × 5/3), never taller than the screen.
  diptych: "h-[min(83.33vw,88svh)] lg:h-[min(88svh,62vw)]",
};

/** Each frame's shape, so the photo file is sized for the crop (coverSizes). */
function frameShape(frame: PlateFrame, img?: Project["images"][number]): FrameShape {
  if (frame === "portrait") return 4 / 5;
  // 50vw wide; min(83.33vw, 88svh) tall on phones, about min(88svh, 62vw) at lg.
  if (frame === "diptych") return { base: 3 / 5, lg: 4 / 5 };
  return plateRatio(img);
}

/** The plate's second line: «کابینت آشپزخانه · ام‌دی‌اف مات · صفحه چوبی». */
export function plateMeta(project: Project, category?: Category): string[] {
  return [category?.title, ...(project.materials ?? [])].filter((s): s is string => Boolean(s?.trim()));
}

/**
 * The label's quiet second line (13px fg-3, «·» in hair-strong). On a narrow
 * plate it wraps only between items, after a dot, never inside «ام‌دی‌اف کرم».
 */
export function PlateMeta({ items, className }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <p className={`text-caption leading-[1.7] text-fg-3 ${className ?? ""}`}>
      {items.map((m, i) => (
        <span key={`${m}-${i}`}>
          {i > 0 && "\u200b"}
          <span className="whitespace-nowrap">
            {m}
            {i < items.length - 1 && (
              <>
                <span aria-hidden="true" className="sep">
                  ·
                </span>
                <span className="sr-only">، </span>
              </>
            )}
          </span>
        </span>
      ))}
    </p>
  );
}

interface Props {
  project: Project;
  /** The work's catalogue number (catalogueNumber()); 0 hides it. */
  number: number;
  category?: Category;
  /** Real rendered width per breakpoint. */
  sizes: string;
  frame?: PlateFrame;
  /** Title size (WorkCaption): "card" 21 → 26, "diptych" 20 below lg, "compact" 19 below lg. */
  titleSize?: "card" | "diptych" | "compact";
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  captionClassName?: string;
}

/**
 * A work as a plate in a printed catalogue: the photo in its frame (tile
 * behind it, the admin's focus point kept in view), then the label: the brass
 * catalogue number, the title in Markazi, the category · materials in fg-3.
 * One link, one tab stop.
 */
export default function Plate({
  project,
  number,
  category,
  sizes,
  frame = "plate",
  titleSize = "card",
  priority,
  className,
  style,
  captionClassName,
}: Props) {
  const img = project.images[0];
  return (
    <Link href={projectHref(project.slug)} className={`group block ${className ?? ""}`} style={style}>
      <span className={`media ${FRAME[frame]}`} style={plateVars(img)}>
        {img ? (
          <SmartImage image={img} fill sizes={sizes} priority={priority} frame={frameShape(frame, img)} />
        ) : (
          <span className="grid h-full place-items-center text-caption text-fg-3">بدون عکس</span>
        )}
      </span>
      <WorkCaption title={project.title} index={number || undefined} size={titleSize} className={captionClassName}>
        <PlateMeta items={plateMeta(project, category)} className="mt-1" />
      </WorkCaption>
    </Link>
  );
}
