import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import SmartImage from "@/components/site/SmartImage";
import { type FrameShape } from "@/lib/catalogue";
import { faNum } from "@/lib/fa";
import { projectHref } from "@/lib/routes";
import type { Category, ImageRef, Project } from "@/lib/types";

export const PROJECT_CARD_SIZES = "(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 96vw";

export type CardFrame = "natural" | "square" | "portrait" | "tall" | "gallery";

const FRAME_CLASS: Record<CardFrame, string> = {
  natural: "aspect-(--ar)",
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  tall: "aspect-[3/5]",
  gallery: "aspect-[4/3]",
};

function defaultShape(frame: CardFrame, image?: ImageRef | null): FrameShape | undefined {
  if (frame === "square") return 1;
  if (frame === "portrait") return 4 / 5;
  if (frame === "tall") return 3 / 5;
  if (frame === "gallery") return 4 / 3;
  return image ? (image.width || 4) / (image.height || 5) : undefined;
}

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

export function WorkIndex({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`idx me-2 ${className ?? ""}`}>
      {faNum(n)}
    </span>
  );
}

export function MaterialsLine({ items, className }: { items: string[]; className?: string }) {
  const list = items.filter(Boolean);
  if (list.length === 0) return null;
  return (
    <p className={`text-caption leading-[1.7] text-fg-3 ${className ?? ""}`}>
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
  index?: number;
  meta?: string[];
  size?: "card" | "compact" | "diptych" | "feature";
  description?: string;
  as?: "h2" | "h3" | "p";
  className?: string;
  children?: ReactNode;
}

const TITLE_SIZE: Record<NonNullable<CaptionProps["size"]>, string> = {
  card: "type-card",
  compact: "type-card",
  diptych: "type-card",
  feature: "type-card lg:type-title",
};

export function WorkCaption({
  title,
  meta,
  size = "card",
  description,
  as: Title = "h3",
  className,
  children,
}: CaptionProps) {
  return (
    <div className={`pt-3.5 ${className ?? ""}`}>
      <Title className={`${TITLE_SIZE[size]} text-fg`}>
        <span className="u-reveal">{title}</span>
      </Title>
      {description && (
        <p className="type-small mt-1.5 max-w-[36ch] text-fg-2">{description}</p>
      )}
      {meta && meta.length > 0 && <MaterialsLine items={meta} className="mt-1" />}
      {children}
    </div>
  );
}

interface Props {
  project: Project;
  index?: number;
  sizes?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  frame?: CardFrame;
  size?: CaptionProps["size"];
  meta?: "materials" | "category" | "catalogue" | "none";
  category?: Category;
  position?: string;
  className?: string;
  style?: CSSProperties;
  frameClassName?: string;
  frameShape?: FrameShape;
  captionClassName?: string;
}

/**
 * Frameless Coated-Paper Plate: zero outer box border, soft paper edge,
 * subtle gloss sweep on hover, and calm typographic caption below.
 */
export default function ProjectCard({
  project,
  sizes,
  priority,
  loading,
  frame = "square",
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
  const photoCount = project.images.length;
  const materials = project.materials?.filter(Boolean) ?? [];
  const second =
    meta === "none"
      ? []
      : meta === "catalogue"
        ? [category?.title ?? "", ...materials.slice(0, 2)].filter(Boolean)
        : meta === "category"
          ? category
            ? [category.title]
            : []
          : materials.length > 0
            ? materials.slice(0, 2)
            : category
              ? [category.title]
              : [];

  return (
    <Link href={projectHref(project.slug)} className={`group block ${className ?? ""}`} style={style}>
      <span
        className={`plate-photo relative ${FRAME_CLASS[frame]} ${frameClassName ?? ""}`}
        style={ratioVars(cover)}
      >
        {cover ? (
          <SmartImage
            image={cover}
            fill
            priority={priority}
            loading={loading}
            quality={75}
            sizes={sizes ?? PROJECT_CARD_SIZES}
            position={position}
            frame={frameShape ?? defaultShape(frame, cover)}
          />
        ) : (
          <span className="grid h-full place-items-center text-caption text-fg-3">بدون عکس</span>
        )}
        {photoCount > 1 && (
          <span className="pointer-events-none absolute top-2.5 end-2.5 z-10 rounded-[2px] bg-scrim px-2 py-0.5 text-micro text-fg">
            {faNum(photoCount)} عکس
          </span>
        )}
      </span>
      <WorkCaption title={project.title} meta={second} size={size} className={captionClassName} />
    </Link>
  );
}
