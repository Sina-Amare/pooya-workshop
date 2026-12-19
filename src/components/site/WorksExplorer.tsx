"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import ProjectCard, { MaterialsLine, WorkIndex } from "@/components/site/ProjectCard";
import { Highlighted, SuggestionChips } from "@/components/site/search/SearchDialog";
import { ArrowForwardIcon, SearchIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { catalogueLabel, catalogueNumber, plateRatio, plateVars } from "@/lib/catalogue";
import { faCount, faNum } from "@/lib/fa";
import { categoryHref, projectHref } from "@/lib/routes";
import { highlightParts, searchDocs, toSearchDoc, topMaterials } from "@/lib/search";
import type { Category, Project } from "@/lib/types";

interface Props {
  /** Every work, in the admin's order (content.projects): that order is the catalogue numbering. */
  projects: Project[];
  categories: Category[];
}

/** «عکس‌ها» (masonry plates by chapter, the default) or «فهرست» (the catalogue index). */
type View = "gallery" | "list";

interface Chapter {
  category: Category;
  works: Project[];
}

/** What the URL asks for: `?cat=` (what the site links to) or `?category=`, `?view=list` and the search `?q=`. */
function readParams(params: { get(key: string): string | null }): { slug: string; view: View; q: string } {
  return {
    slug: params.get("cat") ?? params.get("category") ?? "",
    view: params.get("view") === "list" ? "list" : "gallery",
    q: params.get("q") ?? "",
  };
}

/** /works, /works?cat=…, /works?view=list, /works?cat=…&view=list, plus &q=… */
function worksHref(slug: string, view: View, q = ""): string {
  let href = slug ? categoryHref(slug) : "/works";
  const add = (part: string) => {
    href += `${href.includes("?") ? "&" : "?"}${part}`;
  };
  if (q.trim()) add(`q=${encodeURIComponent(q.trim())}`);
  if (view === "list") add("view=list");
  return href;
}

/**
 * Runs while the HTML is parsed, before the first paint and before React
 * loads: it applies the category and the view named in the URL to the
 * server-rendered page (the CSS rules below then hide the rest), marks the
 * selected chip and view link, and scrolls the chip row so the chip shows.
 * A link opened cold from Instagram therefore paints the right works at once.
 * (Rendered through innerHTML so it runs on page load only; after hydration
 * React takes over.)
 */
function preScript(slugs: string[]): string {
  const list = JSON.stringify(slugs).replace(/</g, "\\u003c");
  return `<script>(function(){try{var r=document.currentScript.closest("[data-works]");var q=new URLSearchParams(location.search);if((q.get("q")||"").trim())r.setAttribute("data-q","pending");var v=q.get("view")==="list"?"list":"gallery";r.setAttribute("data-view",v);r.querySelectorAll("[data-view-link]").forEach(function(a){if(a.getAttribute("data-view-link")===v)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")});var i=${list}.indexOf(q.get("cat")||q.get("category")||"");if(i<0)return;r.setAttribute("data-active",i);var row=r.querySelector("[data-chips]");row.querySelectorAll("button[data-chip]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-chip")==String(i))});var c=row.querySelector('button[data-chip="'+i+'"]');if(c){var a=row.getBoundingClientRect(),b=c.getBoundingClientRect();if(b.left<a.left+56)row.scrollLeft-=a.left+56-b.left;else if(b.right>a.right-16)row.scrollLeft+=b.right-a.right+16}}catch(e){}})();</script>`;
}

/** Keeps the filter and the view in step with the URL (cold load, back/forward, menu links). */
function UrlSync({ onChange }: { onChange: (slug: string, view: View, q: string) => void }) {
  const { slug, view, q } = readParams(useSearchParams());
  useLayoutEffect(() => {
    onChange(slug, view, q);
  }, [slug, view, q, onChange]);
  return null;
}

/**
 * Scroll the chip row sideways (never the page) so the selected chip is in
 * view, clear of the 48px fade at the row's left (end) edge on phones.
 */
function revealChip(row: HTMLElement | null) {
  const chip = row?.querySelector<HTMLElement>('button[aria-pressed="true"]');
  if (!row || !chip) return;
  const a = row.getBoundingClientRect();
  const b = chip.getBoundingClientRect();
  if (b.left < a.left + 56) row.scrollLeft -= a.left + 56 - b.left;
  else if (b.right > a.right - 16) row.scrollLeft += b.right - a.right + 16;
}

/**
 * Masonry by "shortest column first" (spec §5.7): three columns that start
 * at the desktop offsets [0, .24, .12] (in column widths) and grow by the
 * plate's height (1 / clamped ratio) plus a caption allowance per work.
 * Below lg the column wrappers are display:contents and every card carries
 * its `order`, so the cards fall back into one 2-column grid in list order.
 */
function masonry(works: Project[]): { project: Project; order: number }[][] {
  const heights = [0, 0.24, 0.12];
  const cols: { project: Project; order: number }[][] = [[], [], []];
  works.forEach((project, order) => {
    let c = 0;
    for (let i = 1; i < heights.length; i++) if (heights[i] < heights[c] - 1e-6) c = i;
    cols[c].push({ project, order });
    heights[c] += 1 / plateRatio(project.images[0]) + 0.42;
  });
  return cols;
}

/* ---------- Small icons for the view switch (24 viewBox, 1.4 stroke, as SiteIcons) ---------- */

function ViewIcon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Photos: plates of different heights in two columns. */
function PlatesIcon() {
  return (
    <ViewIcon>
      <path d="M4 4h7v9H4zM13 4h7v5h-7zM4 16h7v4H4zM13 12h7v8h-7z" />
    </ViewIcon>
  );
}

/** Index: a small thumbnail and a line, twice. */
function IndexIcon() {
  return (
    <ViewIcon>
      <path d="M4 4.5h4.5v6H4zM4 13.5h4.5v6H4zM12 7.5h8M12 16.5h8" />
    </ViewIcon>
  );
}

const VIEWS: { id: View; label: string; Icon: () => ReactNode }[] = [
  { id: "gallery", label: "عکس‌ها", Icon: PlatesIcon },
  { id: "list", label: "فهرست", Icon: IndexIcon },
];

/**
 * «عکس‌ها | فهرست»: two plain links (they work without JavaScript too),
 * the current one filled and underlined in brass. Always text + icon.
 */
function ViewSwitch({
  view,
  slug,
  q = "",
  onSelect,
  className,
}: {
  view: View;
  slug: string;
  q?: string;
  onSelect: (view: View, e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="نمایش" className={`border border-control ${className ?? ""}`}>
      {VIEWS.map(({ id, label, Icon }, i) => (
        <a
          key={id}
          href={worksHref(slug, id, q)}
          data-view-link={id}
          aria-current={view === id ? "true" : undefined}
          suppressHydrationWarning
          onClick={(e) => onSelect(id, e)}
          className={`relative inline-flex min-h-11 items-center gap-2 px-4 text-ui leading-[1.7] text-fg-2 transition-colors duration-200 hover:text-fg aria-[current]:bg-raised aria-[current]:text-fg after:absolute after:inset-x-0 after:bottom-0 after:hidden after:h-px after:bg-brass aria-[current]:after:block ${
            i > 0 ? "border-s border-control" : ""
          }`}
        >
          <Icon />
          {label}
        </a>
      ))}
    </div>
  );
}

/** One row of the catalogue index: «۰۱», thumbnail, title, category, materials, year. */
const LIST_COLS =
  "grid-cols-[4.5rem_minmax(0,1fr)_auto] lg:grid-cols-[3rem_5rem_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1fr)_4.5rem_1.5rem]";

/**
 * The works page below its title: a sticky filter bar (category chips with
 * counts, and from lg the view switch), then either the gallery (one chapter
 * per category, masonry plates) or the catalogue index list. The category
 * and the view live in the URL (`/works?cat=…&view=list`), so a filtered
 * view can be shared as a link.
 *
 * The server renders every work in both views; until React has read the URL,
 * the CSS below (set up by the pre-paint script) shows the right part. After
 * that React renders only the selected view and category.
 */
export default function WorksExplorer({ projects, categories }: Props) {
  // Categories that have at least one work, in the owner's order, with their works.
  const chapters = useMemo<Chapter[]>(
    () =>
      categories
        .map((category) => ({
          category,
          works: projects.filter((p) => p.categoryId === category.id),
        }))
        .filter((c) => c.works.length > 0),
    [categories, projects],
  );
  const chapterOf = useMemo(
    () => new Map(chapters.map((c, i) => [c.category.id, i])),
    [chapters],
  );
  const categoryOf = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  // One stable catalogue number per work, whatever the view or filter.
  const numberOf = useMemo(
    () => new Map(projects.map((p) => [p.id, catalogueNumber(projects, p.id)])),
    [projects],
  );
  // Full-text search docs (title, category, materials, summary, description).
  const docs = useMemo(
    () =>
      projects.map((p) => ({
        ...toSearchDoc(p, categoryOf.get(p.categoryId), numberOf.get(p.id) ?? 0),
        id: p.id,
      })),
    [projects, categoryOf, numberOf],
  );
  const suggestions = useMemo(
    () => ({
      categories: chapters.map((c) => c.category.title),
      materials: topMaterials(docs, 6),
    }),
    [chapters, docs],
  );

  // "" = all works. Start as the server rendered (all, gallery) so hydration matches.
  const [active, setActive] = useState("");
  const [view, setView] = useState<View>("gallery");
  // false until the URL has been read: render both views (the CSS picks one).
  const [synced, setSynced] = useState(false);
  const [stuck, setStuck] = useState(false);
  // The search («?q=»). Empty = no search: the page behaves exactly as before.
  const [q, setQ] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const activeIndex = chapters.findIndex((c) => c.category.slug === active);
  const activeCat = activeIndex >= 0 ? chapters[activeIndex].category : undefined;

  const syncFromUrl = useCallback(
    (slug: string, nextView: View, nextQ: string) => {
      const known = chapters.some((c) => c.category.slug === slug) ? slug : "";
      setActive(known);
      setView(nextView);
      // While the visitor types in the field, the field leads (the URL follows it).
      if (document.activeElement !== inputRef.current) setQ(nextQ);
      setSynced(true);
      requestAnimationFrame(() => revealChip(rowRef.current));
    },
    [chapters],
  );

  // The bar gets its solid ground only once it actually sticks (a solid bar
  // over the top glow would show a seam).
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const io = new IntersectionObserver(([entry]) => {
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  /** If the visitor is below the bar, bring the top of the works back under it. */
  function keepPlace() {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const top = sentinel.getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: window.scrollY + top, behavior: "instant" });
  }

  function selectCategory(slug: string) {
    setActive(slug);
    window.history.replaceState(null, "", worksHref(slug, view, q));
    keepPlace();
  }

  function search(next: string) {
    setQ(next);
    window.history.replaceState(null, "", worksHref(active, view, next));
  }

  function selectView(next: View, e: MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks open a new tab as usual.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setView(next);
    window.history.replaceState(null, "", worksHref(active, next, q));
    keepPlace();
  }

  // Before React reads the URL, these rules do the filtering (see preScript).
  const css =
    `[data-works][data-view="list"] [data-gallery]{display:none}` +
    `[data-works]:not([data-view="list"]) [data-list]{display:none}` +
    chapters
      .map(
        (_, i) =>
          `[data-works][data-active="${i}"] [data-ci]:not([data-ci="${i}"]){display:none}` +
          `[data-works][data-active="${i}"] [data-chapter="${i}"]{padding-top:3rem}` +
          `@media (min-width:64rem){[data-works][data-active="${i}"] [data-chapter="${i}"]{padding-top:4rem}}`,
      )
      .join("");

  const showGallery = !synced || view === "gallery";
  const showList = !synced || view === "list";
  const query = q.trim();
  // With a query: the matching works, best first (title > category > materials > text).
  const hits = useMemo(() => {
    if (!query) return null;
    const byId = new Map(projects.map((p) => [p.id, p]));
    return searchDocs(docs, query).map((d) => byId.get(d.id)!).filter(Boolean);
  }, [docs, projects, query]);
  const shownChapters = chapters
    .map((chapter, i) => ({
      ...chapter,
      i,
      works: hits ? hits.filter((p) => p.categoryId === chapter.category.id) : chapter.works,
    }))
    .filter((c) => (!activeCat || c.category.id === activeCat.id) && c.works.length > 0);
  const listed = (hits ?? projects).filter(
    (p) => chapterOf.has(p.categoryId) && (!activeCat || p.categoryId === activeCat.id),
  );
  const found = listed.length;
  const foundElsewhere = hits && activeCat ? hits.filter((p) => chapterOf.has(p.categoryId)).length : 0;

  // Mark matching words in the gallery cards' titles (CSS Custom Highlight API;
  // the cards are shared components, so no extra markup is added to them).
  useEffect(() => {
    const registry = (globalThis.CSS as unknown as { highlights?: Map<string, unknown> })?.highlights;
    const HighlightCtor = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
    if (!registry || !HighlightCtor) return;
    registry.delete("works-search");
    if (!query || !rootRef.current) return;
    const ranges: Range[] = [];
    rootRef.current.querySelectorAll("[data-gallery] a.group h3 .u-reveal").forEach((el) => {
      const node = el.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE) return;
      let offset = 0;
      for (const part of highlightParts(node.textContent ?? "", query)) {
        if (part.hit) {
          const range = document.createRange();
          range.setStart(node, offset);
          range.setEnd(node, offset + part.text.length);
          ranges.push(range);
        }
        offset += part.text.length;
      }
    });
    if (ranges.length) registry.set("works-search", new HighlightCtor(...ranges));
    return () => {
      registry.delete("works-search");
    };
  }, [query, active, view, synced, hits]);
  const listHasYear = listed.some((p) => p.year?.trim());

  const chipClass =
    "relative inline-flex min-h-12 shrink-0 items-center whitespace-nowrap text-ui leading-[1.7] text-fg-2 transition-colors duration-200 hover:text-fg aria-pressed:text-fg after:absolute after:inset-x-0 after:-bottom-px after:hidden after:h-px after:bg-brass aria-pressed:after:block lg:min-h-16";

  return (
    <div
      ref={rootRef}
      data-works=""
      data-active={activeIndex >= 0 ? activeIndex : undefined}
      data-view={view}
      // "pending" (set by the pre-paint script for a ?q= link) hides the works until React applies the search.
      data-q={synced ? "ready" : undefined}
      // The pre-paint script may already have set data-active / data-view from the URL.
      suppressHydrationWarning
    >
      <style>{css}</style>

      {/* The search field, then (below lg) the view switch; from lg the switch is in the bar. */}
      <div className="page-wrap mt-6 flex flex-col items-start gap-4 lg:mt-10">
        <form
          role="search"
          action="/works"
          onSubmit={(e) => {
            e.preventDefault();
            inputRef.current?.blur();
          }}
          className="flex w-full max-w-[34rem] items-center gap-3 border-b border-control pe-1 transition-colors focus-within:border-brass"
        >
          <SearchIcon size={20} className="text-brass" />
          <label htmlFor="works-search" className="sr-only">
            جستجو در نمونه‌کارها
          </label>
          <input
            ref={inputRef}
            id="works-search"
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && q) {
                e.preventDefault();
                search("");
              }
            }}
            placeholder="جستجو: کمد، گردو، کافی‌بار…"
            className="works-search-input h-12 min-w-0 flex-1 bg-transparent text-body text-fg placeholder:text-fg-3 focus:outline-none"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                search("");
                inputRef.current?.focus();
              }}
              className="inline-flex min-h-11 items-center px-1 text-caption text-fg-3 transition-colors hover:text-fg"
            >
              پاک کردن
            </button>
          )}
        </form>
        <ViewSwitch view={view} slug={active} q={q} onSelect={selectView} className="inline-flex lg:hidden" />
      </div>

      <div ref={sentinelRef} aria-hidden="true" className="mt-8 h-px" />
      <div
        className={`sticky top-0 z-30 -mt-px border-b border-hair transition-colors duration-200 ${
          stuck ? "bg-ground" : "bg-transparent"
        }`}
      >
        <div className="page-wrap flex items-center justify-between gap-8">
          <div
            ref={rowRef}
            data-chips=""
            role="group"
            aria-label="دسته‌ها"
            className="scrollbar-none -mx-margin flex min-w-0 flex-1 gap-x-8 overflow-x-auto overscroll-x-contain px-margin [mask-image:linear-gradient(to_right,transparent_0,#000_3rem)] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:[mask-image:none] lg:gap-x-12"
          >
            <button
              type="button"
              data-chip=""
              aria-pressed={!activeCat}
              suppressHydrationWarning
              onClick={() => selectCategory("")}
              className={chipClass}
            >
              همه
              <sup className="count-sup">
                {faNum(projects.length)}
                <span className="sr-only"> کار</span>
              </sup>
            </button>
            {chapters.map(({ category, works }, i) => (
              <button
                key={category.id}
                type="button"
                data-chip={i}
                aria-pressed={activeCat?.id === category.id}
                suppressHydrationWarning
                onClick={() => selectCategory(category.slug)}
                className={chipClass}
              >
                {category.title}
                <sup className="count-sup">
                  {faNum(works.length)}
                  <span className="sr-only"> کار</span>
                </sup>
              </button>
            ))}
          </div>
          <ViewSwitch
            view={view}
            slug={active}
            q={q}
            onSelect={selectView}
            className="hidden shrink-0 lg:inline-flex"
          />
        </div>
      </div>

      <div
        hidden
        dangerouslySetInnerHTML={{ __html: preScript(chapters.map((c) => c.category.slug)) }}
      />

      {/* ---------- Search: how many works match, or a calm empty state ---------- */}
      {synced && query && found > 0 && (
        <div className="page-wrap pt-6 lg:pt-8">
          <p role="status" className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-ui leading-[1.7] text-fg-2">
            <span>
              <span className="text-brass">{faNum(found)}</span> کار برای «<span className="text-fg">{query}</span>»
              {activeCat ? ` در ${activeCat.title}` : ""}
            </span>
            <button
              type="button"
              onClick={() => search("")}
              className="inline-flex min-h-11 items-center text-caption text-fg-3 underline decoration-hair-strong underline-offset-[6px] transition-colors hover:text-fg hover:decoration-current"
            >
              پاک کردن
            </button>
          </p>
        </div>
      )}
      {synced && query && found === 0 && (
        <div className="page-wrap pt-10 pb-16 lg:pt-16 lg:pb-24">
          <div role="status">
            <p className="font-display text-[1.75rem] leading-[1.4] text-fg lg:text-[2.5rem]">
              برای «{query}»{activeCat ? ` در ${activeCat.title}` : ""} چیزی پیدا نشد.
            </p>
            {activeCat && foundElsewhere > 0 ? (
              <p className="mt-3 text-body text-fg-2">
                در دسته‌های دیگر {faNum(foundElsewhere)} کار هست.{" "}
                <button
                  type="button"
                  onClick={() => selectCategory("")}
                  className="text-fg underline decoration-brass underline-offset-[6px]"
                >
                  همه را ببینید
                </button>
              </p>
            ) : null}
          </div>
          <p className="mt-6 mb-6 text-body text-fg-2">یکی از این‌ها را امتحان کنید:</p>
          <SuggestionChips
            categories={suggestions.categories}
            materials={suggestions.materials}
            onPick={(term) => search(term)}
          />
          <button
            type="button"
            onClick={() => search("")}
            className="mt-10 inline-flex min-h-11 items-center gap-2 text-ui text-fg-2 underline decoration-hair-strong underline-offset-[6px] transition-colors hover:text-fg"
          >
            پاک کردن جستجو و دیدن همه‌ی کارها
          </button>
        </div>
      )}

      {/* ---------- «عکس‌ها»: one chapter per category, masonry plates ---------- */}
      {showGallery && (
        <div data-gallery="">
          {shownChapters.map(({ category, works, i }, n) => (
            <section
              key={category.id}
              data-ci={i}
              data-chapter={i}
              aria-labelledby={`chapter-${i}`}
              className={n === 0 ? (query ? "pt-8 lg:pt-12" : "pt-12 lg:pt-16") : "pt-24 lg:pt-32"}
            >
              <div className="page-wrap">
                <header className="mb-12 lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-gap">
                  <h2 id={`chapter-${i}`} className="type-display text-fg lg:col-span-7">
                    {category.title}
                    <sup className="relative top-0 ms-[0.35em] align-[1.5em] font-body text-small leading-[0] font-normal text-brass">
                      {faCount(works.length)}
                    </sup>
                  </h2>
                  {category.description && (
                    <p className="type-small mt-3 max-w-[44ch] leading-loose text-fg-3 lg:col-span-4 lg:col-start-9 lg:mt-0 lg:mb-3">
                      {category.description}
                    </p>
                  )}
                </header>
                <div className="grid grid-cols-2 gap-x-gap gap-y-12 pb-16 lg:grid-cols-3 lg:items-start lg:gap-x-12 lg:pb-0">
                  {masonry(works).map((col, c) => (
                    <div
                      key={c}
                      className={`contents lg:flex lg:flex-col lg:gap-24 ${
                        c === 1 ? "lg:pt-24" : c === 2 ? "lg:pt-12" : ""
                      }`}
                    >
                      {col.map(({ project, order }) => {
                        const lead = order === 0;
                        // After the lead, the left column (2nd, 4th…) drops 64px: a calm stagger.
                        const dropped = order > 0 && order % 2 === 0;
                        return (
                          <ProjectCard
                            key={project.id}
                            project={project}
                            index={numberOf.get(project.id)}
                            category={categoryOf.get(project.categoryId)}
                            meta="catalogue"
                            frame="portrait"
                            frameShape={{ base: 4 / 5, lg: plateRatio(project.images[0]) }}
                            size={lead ? "card" : "compact"}
                            sizes={
                              lead
                                ? "(min-width: 1024px) 30vw, 100vw"
                                : "(min-width: 1024px) 30vw, 50vw"
                            }
                            priority={i === 0 && order === 0}
                            className={`${lead ? "col-span-2 lg:col-span-1" : ""} ${
                              dropped ? "translate-y-16 lg:translate-y-0" : ""
                            }`}
                            style={{ order, ...plateVars(project.images[0]) }}
                            // Phones: a uniform 4:5 plate. Desktop: the photo's own shape,
                            // kept between 4:3 and 3:5 (cropped around its focus point). Never taller
                            // than the screen (a full-width lead on a tablet would be).
                            frameClassName="w-full max-h-[80svh] lg:aspect-(--plate) lg:max-h-[88svh]"
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ---------- «فهرست»: the catalogue index, in catalogue order ---------- */}
      {showList && !(synced && query && found === 0) && (
        <div data-list="" className="page-wrap pt-2 lg:pt-12">
          <h2 className="sr-only">{activeCat ? `فهرست ${activeCat.title}` : "فهرست همه‌ی کارها"}</h2>
          {/* Column labels (desktop): the rows read as a printed catalogue index. */}
          <div
            aria-hidden="true"
            className={`hidden items-end gap-x-6 border-b border-hair pb-3 text-caption leading-[1.7] text-fg-3 lg:grid ${LIST_COLS}`}
          >
            <span>شماره</span>
            <span>عکس</span>
            <span>نام کار</span>
            <span>دسته</span>
            <span>متریال</span>
            <span>{listHasYear ? "سال" : ""}</span>
            <span />
          </div>
          {/* Phones: the filter bar's rule is the list's top rule. */}
          <ul>
            {listed.map((project) => {
              const n = numberOf.get(project.id) ?? 0;
              const category = categoryOf.get(project.categoryId);
              const cover = project.images[0];
              const materials = project.materials?.filter(Boolean) ?? [];
              const year = project.year?.trim() ? faNum(project.year.trim()) : "";
              return (
                <li
                  key={project.id}
                  data-ci={chapterOf.get(project.categoryId)}
                  className="group/row border-b border-hair"
                >
                  <Link
                    href={projectHref(project.slug)}
                    className={`grid items-center gap-x-4 py-4 lg:gap-x-6 lg:py-5 ${LIST_COLS}`}
                  >
                    <span aria-hidden="true" className="idx hidden lg:block">
                      {catalogueLabel(n)}
                    </span>
                    <span className="media aspect-[4/5]">
                      {cover ? (
                        <SmartImage image={cover} fill sizes="80px" frame={4 / 5} alt="" />
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <h3 className="type-card text-fg max-lg:text-[1.1875rem]">
                        {n > 0 && <WorkIndex n={n} className="lg:hidden" />}
                        <span className="u-reveal">
                          {query ? <Highlighted text={project.title} query={query} /> : project.title}
                        </span>
                      </h3>
                      <MaterialsLine
                        items={[category?.title ?? "", ...materials, year].filter(Boolean)}
                        className="mt-1 lg:hidden"
                      />
                    </span>
                    <span className="hidden text-ui leading-[1.7] text-fg-2 lg:block">
                      {category?.title}
                    </span>
                    <span className="hidden lg:block">
                      <MaterialsLine items={materials} />
                    </span>
                    <span className="hidden text-ui leading-[1.7] text-fg-2 lg:block">{year}</span>
                    <ArrowForwardIcon className="text-fg-3 transition-[color,transform] duration-[350ms] ease-atelier group-hover/row:text-brass motion-safe:group-hover/row:-translate-x-1.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Suspense fallback={null}>
        <UrlSync onChange={syncFromUrl} />
      </Suspense>
    </div>
  );
}

