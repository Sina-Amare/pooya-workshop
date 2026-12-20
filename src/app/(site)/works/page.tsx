import type { Metadata } from "next";
import WorksExplorer from "@/components/site/WorksExplorer";
import { getContent } from "@/lib/content";
import { faNum } from "@/lib/fa";

function listFa(items: string[]): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings, categories, projects } = await getContent();
  const titles = categories
    .filter((c) => projects.some((p) => p.categoryId === c.id))
    .map((c) => c.title);
  const description = titles.length
    ? `عکس و شرح نمونه‌کارهای ${settings.businessName}: ${listFa(titles)}.`
    : `عکس و شرح نمونه‌کارهای ${settings.businessName}.`;
  return { title: "نمونه‌کارها", description };
}

export default async function WorksPage() {
  const { categories, projects } = await getContent();
  const used = categories.filter((c) => projects.some((p) => p.categoryId === c.id)).length;

  return (
    <div className="pb-16 lg:pb-24">
      <div className="page-wrap flex flex-wrap items-baseline justify-between gap-4 pt-6 lg:pt-10">
        <h1 className="type-display-xl text-fg">نمونه‌کارها</h1>
        {projects.length > 0 && (
          <p className="font-display text-small text-brass tabular-nums">
            {used > 1
              ? `${faNum(projects.length)} نمونه در ${faNum(used)} دسته`
              : `${faNum(projects.length)} نمونه`}
          </p>
        )}
      </div>
      {projects.length > 0 ? (
        <WorksExplorer projects={projects} categories={categories} />
      ) : (
        <p className="page-wrap type-lead pt-12 text-fg-2">هنوز نمونه‌ای نگذاشته‌ام.</p>
      )}
    </div>
  );
}
