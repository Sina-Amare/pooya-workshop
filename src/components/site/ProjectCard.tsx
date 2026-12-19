import Link from "next/link";
import SmartImage from "@/components/site/SmartImage";
import { joinFa } from "@/lib/fa";
import { projectHref } from "@/lib/routes";
import type { Category, Project } from "@/lib/types";

/** `sizes` for a card in ProjectGrid (2 cols → 3 cols at 640px → 4 cols of ~270px at 1024px). */
export const PROJECT_CARD_SIZES = "(min-width: 1024px) 270px, (min-width: 640px) 31vw, 47vw";

interface Props {
  project: Project;
  /** Used for the second caption line when meta="category" or the project has no materials. */
  category?: Category;
  /** Second caption line. Default "materials" (first two, joined with «، »). */
  meta?: "materials" | "category" | "none";
  /** Real rendered width of the photo. Default PROJECT_CARD_SIZES. */
  sizes?: string;
  /** Above the fold (e.g. the first 4 cards): load eagerly. */
  priority?: boolean;
  /** @deprecated use `priority` */
  priorityImage?: boolean;
}

/**
 * A work in a grid: a 4:5 photo (cropped, 3px corners) with a printed caption
 * under it: the title, then the materials. Never text on the photo.
 */
export default function ProjectCard({
  project,
  category,
  meta = "materials",
  sizes,
  priority,
  priorityImage,
}: Props) {
  const cover = project.images[0];
  const materials = joinFa((project.materials ?? []).slice(0, 2));
  const second =
    meta === "none"
      ? ""
      : meta === "category"
        ? (category?.title ?? "")
        : materials || (category?.title ?? "");
  return (
    <Link href={projectHref(project.slug)} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-img bg-tile">
        {cover ? (
          <SmartImage
            image={cover}
            fill
            priority={priority ?? priorityImage}
            sizes={sizes ?? PROJECT_CARD_SIZES}
            className="object-cover"
          />
        ) : (
          <div className="type-small grid h-full place-items-center text-ink-2">بدون عکس</div>
        )}
      </div>
      <h3 className="type-caption mt-2 line-clamp-2 text-ink decoration-plaque decoration-2 underline-offset-[5px] group-hover:underline">
        {project.title}
      </h3>
      {second && <p className="type-small mt-0.5 line-clamp-1 text-ink-2">{second}</p>}
    </Link>
  );
}
