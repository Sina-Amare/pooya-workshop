import ProjectCard, { PROJECT_CARD_SIZES } from "@/components/site/ProjectCard";
import type { Category, Project } from "@/lib/types";

/** Grid classes shared by every works grid: 2 cols (12px gap) → 3 at 640px → 4 at 1024px. */
export const PROJECT_GRID_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8";

interface Props {
  projects: Project[];
  /** Lets each card resolve its category (for meta="category" or the no-materials fallback). */
  categories?: Category[];
  /** How many leading cards load eagerly (above the fold). Default 0. */
  priorityCount?: number;
  meta?: "materials" | "category" | "none";
  className?: string;
}

/** The camera-roll grid of works (home, works page, related works, 404). */
export default function ProjectGrid({
  projects,
  categories,
  priorityCount = 0,
  meta,
  className,
}: Props) {
  return (
    <ul className={`${PROJECT_GRID_CLASS} ${className ?? ""}`}>
      {projects.map((project, i) => (
        <li key={project.id} className="min-w-0">
          <ProjectCard
            project={project}
            category={categories?.find((c) => c.id === project.categoryId)}
            meta={meta}
            sizes={PROJECT_CARD_SIZES}
            priority={i < priorityCount}
          />
        </li>
      ))}
    </ul>
  );
}
