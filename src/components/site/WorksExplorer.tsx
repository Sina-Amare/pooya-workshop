"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import ProjectCard, { PROJECT_CARD_SIZES } from "@/components/site/ProjectCard";
import { PROJECT_GRID_CLASS } from "@/components/site/ProjectGrid";
import { faNum } from "@/lib/fa";
import { categoryHref } from "@/lib/routes";
import type { Category, Project } from "@/lib/types";

interface Props {
  projects: Project[];
  categories: Category[];
  /** Leading cards (in the unfiltered order) that load eagerly. Default 4. */
  priorityCount?: number;
}

/** The category in the URL: `?cat=` (what the site links to) or `?category=`. */
function slugFromParams(params: { get(key: string): string | null }): string {
  return params.get("cat") ?? params.get("category") ?? "";
}

/**
 * Runs while the HTML is parsed, before the first paint and before React
 * loads: if the URL names a category, it marks it on the wrapper so the CSS
 * below shows only that category's works and its chip looks selected. A link
 * opened cold from Instagram therefore paints the right works at once.
 * (Rendered through innerHTML so the browser runs it on page load only;
 * after hydration React takes over.)
 */
function preScript(slugs: string[]): string {
  const list = JSON.stringify(slugs).replace(/</g, "\\u003c");
  return `<script>(function(){try{var r=document.currentScript.closest("[data-works]");var q=new URLSearchParams(location.search);var i=${list}.indexOf(q.get("cat")||q.get("category")||"");if(i<0)return;r.setAttribute("data-active",i);var row=r.querySelector("[data-chips]");row.querySelectorAll("button[data-ci]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-ci")==String(i))});var c=row.querySelector('button[data-ci="'+i+'"]');if(c){var a=row.getBoundingClientRect(),b=c.getBoundingClientRect();if(b.left<a.left)row.scrollLeft-=a.left-b.left+16;else if(b.right>a.right)row.scrollLeft+=b.right-a.right+16}}catch(e){}})();</script>`;
}

/** Keeps the filter in step with the URL (cold load, back/forward, menu links). */
function UrlSync({ onChange }: { onChange: (slug: string) => void }) {
  const slug = slugFromParams(useSearchParams());
  useLayoutEffect(() => {
    onChange(slug);
  }, [slug, onChange]);
  return null;
}

/** Scroll a chip row sideways (never the page) so the selected chip is in view. */
function revealChip(row: HTMLElement | null) {
  const chip = row?.querySelector<HTMLElement>('button[aria-pressed="true"]');
  if (!row || !chip) return;
  const a = row.getBoundingClientRect();
  const b = chip.getBoundingClientRect();
  if (b.left < a.left) row.scrollLeft -= a.left - b.left + 16;
  else if (b.right > a.right) row.scrollLeft += b.right - a.right + 16;
}

/**
 * The works page: one row of category chips (sticky, scrolls sideways on
 * phones) above the grid of all works. The selected category lives in the
 * URL (`/works?cat=…`), so a filtered view can be shared as a link.
 *
 * The server renders every work; the category filter is applied by the CSS
 * rules below until React has read the URL, then React renders only the
 * matching works. Nothing waits for JavaScript to show the right works.
 */
export default function WorksExplorer({ projects, categories, priorityCount = 4 }: Props) {
  // Categories that have at least one work, in the owner's order.
  const cats = useMemo(
    () =>
      categories
        .map((category) => ({
          category,
          count: projects.filter((p) => p.categoryId === category.id).length,
        }))
        .filter((c) => c.count > 0),
    [categories, projects],
  );
  const indexOf = useMemo(() => new Map(cats.map((c, i) => [c.category.id, i])), [cats]);

  // "" = all works. Starts as "" so the first render matches the server HTML.
  const [active, setActive] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const activeIndex = cats.findIndex((c) => c.category.slug === active);
  const activeCat = activeIndex >= 0 ? cats[activeIndex].category : undefined;

  const syncFromUrl = useCallback(
    (slug: string) => {
      const known = cats.some((c) => c.category.slug === slug) ? slug : "";
      setActive(known);
      requestAnimationFrame(() => revealChip(rowRef.current));
    },
    [cats],
  );

  function select(slug: string) {
    setActive(slug);
    window.history.replaceState(null, "", slug ? categoryHref(slug) : "/works");
    // If the visitor has scrolled into the grid, bring its top back under the chips.
    const root = rootRef.current;
    if (root) {
      const headerBottom = window.matchMedia("(min-width: 768px)").matches ? 72 : 0;
      if (root.getBoundingClientRect().top < headerBottom - 1) {
        root.scrollIntoView({ block: "start" });
      }
    }
  }

  // Before React reads the URL, these rules do the filtering (see preScript).
  const css = cats
    .map(
      (_, i) =>
        `[data-works][data-active="${i}"] li[data-ci]:not([data-ci="${i}"]){display:none}` +
        `[data-works][data-active="${i}"] [data-info="${i}"]{display:block}`,
    )
    .join("");

  const chipClass =
    "group relative inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] px-3 type-caption text-ink decoration-ink decoration-2 underline-offset-[6px] transition-colors hover:underline aria-pressed:bg-plaque aria-pressed:text-white aria-pressed:no-underline";
  const countClass = "font-medium tabular-nums text-ink-2 group-aria-pressed:text-white";

  return (
    <div
      ref={rootRef}
      data-works=""
      data-active={activeIndex >= 0 ? activeIndex : undefined}
      // The pre-paint script may already have set data-active from the URL.
      suppressHydrationWarning
      className="scroll-mt-0 md:scroll-mt-[72px]"
    >
      <style>{css}</style>

      {/* Category chips: one row, sticky under the header, scrolls sideways on phones. */}
      <div className="sticky top-0 z-30 border-b border-rule bg-wall md:top-[72px]">
        <div className="container-site">
          <div
            ref={rowRef}
            data-chips=""
            role="group"
            aria-label="دسته‌ها"
            className="scrollbar-none -mx-4 flex gap-1 overflow-x-auto px-4 py-2.5 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0"
          >
            <button
              type="button"
              data-ci=""
              aria-pressed={!activeCat}
              suppressHydrationWarning
              onClick={() => select("")}
              className={chipClass}
            >
              همه
              <span className={countClass}>
                {faNum(projects.length)}
                <span className="sr-only"> کار</span>
              </span>
            </button>
            {cats.map(({ category, count }, i) => (
              <button
                key={category.id}
                type="button"
                data-ci={i}
                aria-pressed={activeCat?.id === category.id}
                suppressHydrationWarning
                onClick={() => select(category.slug)}
                className={chipClass}
              >
                {category.title}
                <span className={countClass}>
                  {faNum(count)}
                  <span className="sr-only"> کار</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        hidden
        dangerouslySetInnerHTML={{ __html: preScript(cats.map((c) => c.category.slug)) }}
      />

      <div className="container-site pt-5 pb-14 lg:pt-8 lg:pb-24">
        {/* For screen readers: names what the grid below shows (cards are h3). */}
        <h2 className="sr-only">{activeCat ? activeCat.title : "همه کارها"}</h2>
        {/* The selected category's one-line description (set in the admin). */}
        {cats.map(({ category }, i) =>
          category.description ? (
            <p
              key={category.id}
              data-info={i}
              className={`type-body mb-5 max-w-[40rem] text-ink-2 lg:mb-7 ${
                activeCat?.id === category.id ? "" : "hidden"
              }`}
            >
              {category.description}
            </p>
          ) : null,
        )}

        <ul className={PROJECT_GRID_CLASS}>
          {projects.map((project, i) => {
            if (activeCat && project.categoryId !== activeCat.id) return null;
            return (
              <li
                key={project.id}
                data-ci={indexOf.get(project.categoryId) ?? -1}
                className="min-w-0"
              >
                <ProjectCard
                  project={project}
                  category={categories.find((c) => c.id === project.categoryId)}
                  sizes={PROJECT_CARD_SIZES}
                  priority={i < priorityCount}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <Suspense fallback={null}>
        <UrlSync onChange={syncFromUrl} />
      </Suspense>
    </div>
  );
}
