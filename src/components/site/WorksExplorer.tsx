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
import ProjectCard, { MaterialsLine } from "@/components/site/ProjectCard";
import { Highlighted, SuggestionChips } from "@/components/site/search/SearchDialog";
import { ArrowForwardIcon, SearchIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { catalogueNumber } from "@/lib/catalogue";
import { faNum } from "@/lib/fa";
import { categoryHref, projectHref } from "@/lib/routes";
import { highlightParts, searchDocs, toSearchDoc, topMaterials } from "@/lib/search";
import type { Category, Project } from "@/lib/types";

interface Props {
  projects: Project[];
  categories: Category[];
}

type View = "gallery" | "list";

interface Chapter {
  category: Category;
  works: Project[];
}

function readParams(params: { get(key: string): string | null }): { slug: string; view: View; q: string } {
  return {
    slug: params.get("cat") ?? params.get("category") ?? "",
    view: params.get("view") === "list" ? "list" : "gallery",
    q: params.get("q") ?? "",
  };
}

function worksHref(slug: string, view: View, q = ""): string {
  let href = slug ? categoryHref(slug) : "/works";
  const add = (part: string) => {
    href += `${href.includes("?") ? "&" : "?"}${part}`;
  };
  if (q.trim()) add(`q=${encodeURIComponent(q.trim())}`);
  if (view === "list") add("view=list");
  return href;
}

function preScript(slugs: string[]): string {
  const list = JSON.stringify(slugs).replace(/</g, "\\u003c");
  return `<script>(function(){try{var r=document.currentScript.closest("[data-works]");var q=new URLSearchParams(location.search);if((q.get("q")||"").trim())r.setAttribute("data-q","pending");var v=q.get("view")==="list"?"list":"gallery";r.setAttribute("data-view",v);r.querySelectorAll("[data-view-link]").forEach(function(a){if(a.getAttribute("data-view-link")===v)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")});var i=${list}.indexOf(q.get("cat")||q.get("category")||"");if(i<0)return;r.setAttribute("data-active",i);var row=r.querySelector("[data-chips]");row.querySelectorAll("button[data-chip]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-chip")==String(i))});var c=row.querySelector('button[data-chip="'+i+'"]');if(c){var a=row.getBoundingClientRect(),b=c.getBoundingClientRect();if(b.left<a.left+56)row.scrollLeft-=a.left+56-b.left;else if(b.right>a.right-16)row.scrollLeft+=b.right-a.right+16}}catch(e){}})();</script>`;
}

function UrlSync({ onChange }: { onChange: (slug: string, view: View, q: string) => void }) {
  const { slug, view, q } = readParams(useSearchParams());
  useLayoutEffect(() => {
    onChange(slug, view, q);
  }, [slug, view, q, onChange]);
  return null;
}

function revealChip(row: HTMLElement | null) {
  const chip = row?.querySelector<HTMLElement>('button[aria-pressed="true"]');
  if (!row || !chip) return;
  const a = row.getBoundingClientRect();
  const b = chip.getBoundingClientRect();
  if (b.left < a.left + 56) row.scrollLeft -= a.left + 56 - b.left;
  else if (b.right > a.right - 16) row.scrollLeft += b.right - a.right + 16;
}

function ViewIcon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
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

function PlatesIcon() {
  return (
    <ViewIcon>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </ViewIcon>
  );
}

function IndexIcon() {
  return (
    <ViewIcon>
      <rect x="4" y="4.5" width="4.5" height="6" rx="1" />
      <rect x="4" y="13.5" width="4.5" height="6" rx="1" />
      <path d="M12 7.5h8M12 16.5h8" />
    </ViewIcon>
  );
}

const VIEWS: { id: View; label: string; Icon: () => ReactNode }[] = [
  { id: "gallery", label: "عکس‌ها", Icon: PlatesIcon },
  { id: "list", label: "فهرست", Icon: IndexIcon },
];

/** Soft segmented stone pill switch (zero outline borders). */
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
    <div
      role="group"
      aria-label="نمایش"
      className={`inline-flex items-center gap-3 ${className ?? ""}`}
    >
      {VIEWS.map(({ id, label, Icon }) => (
        <a
          key={id}
          href={worksHref(slug, id, q)}
          data-view-link={id}
          aria-current={view === id ? "true" : undefined}
          suppressHydrationWarning
          onClick={(e) => onSelect(id, e)}
          className="inline-flex min-h-10 items-center gap-1.5 font-display text-small text-fg-3 transition-colors duration-200 hover:text-fg aria-[current]:font-medium aria-[current]:text-brass"
        >
          <Icon />
          {label}
        </a>
      ))}
    </div>
  );
}

const LIST_COLS =
  "grid-cols-[4.5rem_minmax(0,1fr)_auto] lg:grid-cols-[5.5rem_minmax(0,1.6fr)_minmax(0,0.85fr)_minmax(0,1.1fr)_4.5rem_1.5rem]";

export default function WorksExplorer({ projects, categories }: Props) {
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
  const numberOf = useMemo(
    () => new Map(projects.map((p) => [p.id, catalogueNumber(projects, p.id)])),
    [projects],
  );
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

  const [active, setActive] = useState("");
  const [view, setView] = useState<View>("gallery");
  const [synced, setSynced] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [q, setQ] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const didSyncRef = useRef(false);
  const lastUrlRef = useRef<{ slug: string; q: string } | null>(null);
  const localNavRef = useRef(false);

  const activeIndex = chapters.findIndex((c) => c.category.slug === active);
  const activeCat = activeIndex >= 0 ? chapters[activeIndex].category : undefined;

  const syncFromUrl = useCallback(
    (slug: string, nextView: View, nextQ: string) => {
      const known = chapters.some((c) => c.category.slug === slug) ? slug : "";
      const prev = lastUrlRef.current;
      const changedExternally =
        didSyncRef.current &&
        !localNavRef.current &&
        prev !== null &&
        (prev.slug !== known || prev.q !== nextQ);
      localNavRef.current = false;
      didSyncRef.current = true;
      lastUrlRef.current = { slug: known, q: nextQ };
      setActive(known);
      setView(nextView);
      if (document.activeElement !== inputRef.current) setQ(nextQ);
      setSynced(true);
      if (changedExternally && window.scrollY > 120) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      requestAnimationFrame(() => revealChip(rowRef.current));
    },
    [chapters],
  );

  useEffect(() => {
    const applySearch = (search: string) => {
      const { slug, view: nextView, q: nextQ } = readParams(new URLSearchParams(search));
      const known = chapters.some((c) => c.category.slug === slug) ? slug : "";
      didSyncRef.current = true;
      lastUrlRef.current = { slug: known, q: nextQ };
      setActive(known);
      setView(nextView);
      setQ(nextQ);
      setSynced(true);
      requestAnimationFrame(() => revealChip(rowRef.current));
    };
    const onWorksNav = (e: Event) => {
      const search = (e as CustomEvent<{ search?: string }>).detail?.search ?? window.location.search;
      applySearch(search);
    };
    const onPop = () => applySearch(window.location.search);
    window.addEventListener("works-navigate", onWorksNav);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("works-navigate", onWorksNav);
      window.removeEventListener("popstate", onPop);
    };
  }, [chapters]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const io = new IntersectionObserver(([entry]) => {
      const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top <= headerH + 1);
    });
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  function keepPlace() {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = sentinel.getBoundingClientRect().top;
    if (top < headerH) window.scrollTo({ top: window.scrollY + top - headerH, behavior: "instant" });
  }

  function selectCategory(slug: string) {
    localNavRef.current = true;
    setActive(slug);
    const nextUrl = worksHref(slug, view, q);
    window.history.replaceState(null, "", nextUrl);
    window.dispatchEvent(new CustomEvent("works-state", { detail: { search: new URL(nextUrl, window.location.origin).search } }));
    keepPlace();
  }

  function search(next: string) {
    localNavRef.current = true;
    setQ(next);
    window.history.replaceState(null, "", worksHref(active, view, next));
  }

  function selectView(next: View, e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    localNavRef.current = true;
    setView(next);
    window.history.replaceState(null, "", worksHref(active, next, q));
    keepPlace();
  }

  const css =
    `[data-works][data-view="list"] [data-gallery]{display:none}` +
    `[data-works]:not([data-view="list"]) [data-list]{display:none}` +
    chapters
      .map(
        (_, i) =>
          `[data-works][data-active="${i}"] [data-ci]:not([data-ci="${i}"]){display:none}` +
          `[data-works][data-active="${i}"] [data-chapter="${i}"]{padding-top:1.75rem}` +
          `@media (min-width:64rem){[data-works][data-active="${i}"] [data-chapter="${i}"]{padding-top:2.25rem}}`,
      )
      .join("");

  const showGallery = !synced || view === "gallery";
  const showList = !synced || view === "list";
  const query = q.trim();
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
  const activeMaterials = useMemo(() => {
    const scope = docs.filter((d) => !activeCat || d.categorySlug === activeCat.slug);
    return topMaterials(scope, 8);
  }, [docs, activeCat]);

  const pillClass = (selected: boolean) =>
    `relative inline-flex min-h-12 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 font-display text-small transition-colors duration-200 ${
      selected
        ? "border-brass font-medium text-fg"
        : "border-transparent font-normal text-fg-2 hover:text-fg"
    }`;

  return (
    <div
      ref={rootRef}
      data-works=""
      data-active={activeIndex >= 0 ? activeIndex : undefined}
      data-view={view}
      data-q={synced ? "ready" : undefined}
      suppressHydrationWarning
    >
      <style>{css}</style>

      {/* Whisper-clean sticky hairline filter bar (zero pill soup) */}
      <div ref={sentinelRef} aria-hidden="true" className="mt-6 h-px lg:mt-8" />
      <div
        className={`sticky top-[var(--spacing-header)] z-30 -mt-px overflow-x-clip border-b border-hair transition-colors duration-200 lg:top-[var(--spacing-header-lg)] ${
          stuck ? "bg-ground/95 backdrop-blur-md" : "bg-ground"
        }`}
      >
        <div className="page-wrap flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div
            ref={rowRef}
            data-chips=""
            role="group"
            aria-label="دسته‌ها"
            className="scrollbar-none -mb-px flex w-full min-w-0 flex-1 items-center gap-6 overflow-x-auto overscroll-x-contain max-md:pe-6 max-md:[mask-image:linear-gradient(to_right,transparent_0%,black_28px,black_100%)] md:flex-wrap md:overflow-visible lg:gap-8"
          >
            <button
              type="button"
              data-chip=""
              aria-pressed={!activeCat}
              suppressHydrationWarning
              onClick={() => selectCategory("")}
              className={pillClass(!activeCat)}
            >
              <span>همه</span>
              <span className={`text-micro tabular-nums ${!activeCat ? "text-brass" : "text-fg-3"}`}>
                ({faNum(projects.length)})
                <span className="sr-only"> نمونه</span>
              </span>
            </button>
            {chapters.map(({ category, works }, i) => {
              const selected = activeCat?.id === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  data-chip={i}
                  aria-pressed={selected}
                  suppressHydrationWarning
                  onClick={() => selectCategory(category.slug)}
                  className={pillClass(selected)}
                >
                  <span>{category.title}</span>
                  <span className={`text-micro tabular-nums ${selected ? "text-brass" : "text-fg-3"}`}>
                    ({faNum(works.length)})
                    <span className="sr-only"> نمونه</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 sm:flex-nowrap lg:shrink-0 lg:pb-0">
            <form
              role="search"
              action="/works"
              onSubmit={(e) => {
                e.preventDefault();
                inputRef.current?.blur();
              }}
              className="flex min-w-[9.5rem] flex-1 items-center gap-2 border-b border-hair-strong py-1 transition-colors focus-within:border-brass lg:w-52 lg:flex-none"
            >
              <SearchIcon size={15} className="shrink-0 text-brass" />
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
                placeholder="جستجو…"
                className="works-search-input h-8 min-w-0 flex-1 bg-transparent text-small text-fg placeholder:text-fg-3 focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    search("");
                    inputRef.current?.focus();
                  }}
                  className="inline-flex min-h-10 items-center px-2 text-caption text-fg-3 hover:text-fg"
                >
                  پاک کردن
                </button>
              )}
            </form>

            <ViewSwitch view={view} slug={active} q={q} onSelect={selectView} className="shrink-0" />
          </div>
        </div>
      </div>

      <div
        hidden
        dangerouslySetInnerHTML={{ __html: preScript(chapters.map((c) => c.category.slug)) }}
      />

      {/* Quiet one-tap material/finish filter row derived from real works */}
      {activeMaterials.length > 0 && (
        <div className="page-wrap pt-3">
          <div className="scrollbar-none flex items-center gap-x-4 gap-y-1 overflow-x-auto pb-1 max-md:pe-6 max-md:[mask-image:linear-gradient(to_right,transparent_0%,black_28px,black_100%)] md:flex-wrap md:overflow-visible">
            <span className="inline-flex min-h-10 shrink-0 items-center font-display text-caption text-fg-3">
              متریال
            </span>
            {activeMaterials.map((material) => {
              const selected = query === material;
              return (
                <button
                  key={material}
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => search(selected ? "" : material)}
                  className={`inline-flex min-h-10 shrink-0 items-center border-b font-display text-caption transition-colors ${
                    selected
                      ? "border-brass font-medium text-brass"
                      : "border-transparent text-fg-2 hover:border-hair-strong hover:text-fg"
                  }`}
                >
                  {material}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search status or calm empty state */}
      {synced && query && found > 0 && (
        <div className="page-wrap pt-4">
          <p role="status" className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-small text-fg-2">
            <span>
              <span className="font-medium text-fg">{faNum(found)}</span> نمونه برای «
              <span className="font-medium text-fg">{query}</span>»
              {activeCat ? ` در ${activeCat.title}` : ""}
            </span>
            <button
              type="button"
              onClick={() => search("")}
              className="link text-caption text-fg-3"
            >
              پاک کردن
            </button>
          </p>
        </div>
      )}
      {synced && query && found === 0 && (
        <div className="page-wrap pt-12 pb-16">
          <div role="status">
            <p className="type-title text-fg">
              برای «{query}»{activeCat ? ` در ${activeCat.title}` : ""} نمونه‌ای پیدا نشد.
            </p>
            {activeCat && foundElsewhere > 0 ? (
              <p className="mt-2.5 text-body text-fg-2">
                در دسته‌های دیگر {faNum(foundElsewhere)} نمونه هست.{" "}
                <button
                  type="button"
                  onClick={() => selectCategory("")}
                  className="link font-medium text-fg"
                >
                  دیدن نتایج در همه‌ی دسته‌ها
                </button>
              </p>
            ) : null}
          </div>
          <div className="mt-6">
            <SuggestionChips
              categories={suggestions.categories}
              materials={suggestions.materials}
              onPick={(term) => search(term)}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setActive("");
              setQ("");
              window.history.replaceState(null, "", worksHref("", view, ""));
            }}
            className="btn mt-8"
          >
            دیدن همه‌ی نمونه‌ها
          </button>
        </div>
      )}

      {/* «عکس‌ها»: Spacious balanced architectural gallery chapters */}
      {showGallery && (
        <div data-gallery="">
          {shownChapters.map(({ category, works, i }, n) => (
            <section
              key={category.id}
              data-ci={i}
              data-chapter={i}
              aria-labelledby={`chapter-${i}`}
              className={n === 0 ? "pt-6 lg:pt-10" : "pt-14 lg:pt-20"}
            >
              <div className="page-wrap">
                <header className="mb-7 flex flex-col gap-2 border-b border-hair pb-4 lg:mb-9">
                  <div className="flex items-baseline gap-2.5">
                    <h2 id={`chapter-${i}`} className="type-display text-fg">
                      {category.title}
                    </h2>
                    <span className="font-display text-small text-brass tabular-nums">
                      ({faNum(works.length)})
                    </span>
                  </div>
                  {category.description && (
                    <p className="max-w-[60ch] text-small text-fg-2">{category.description}</p>
                  )}
                </header>

                <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
                  {works.map((project, order) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      category={categoryOf.get(project.categoryId)}
                      meta="materials"
                      frame="square"
                      size="card"
                      sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 96vw"
                      priority={i === 0 && order < 3}
                      loading={i === 0 && order >= 3 && order < 6 ? "eager" : undefined}
                    />
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* «فهرست»: soft tonal scannable list */}
      {showList && !(synced && query && found === 0) && (
        <div data-list="" className="page-wrap pt-6 lg:pt-8">
          <h2 className="sr-only">
            {activeCat ? `فهرست ${activeCat.title}` : "فهرست همه‌ی نمونه‌ها"}
          </h2>
          <div
            aria-hidden="true"
            className={`hidden items-end gap-x-6 px-3 pb-3 text-caption text-fg-3 lg:grid ${LIST_COLS}`}
          >
            <span>عکس</span>
            <span>عنوان</span>
            <span>دسته</span>
            <span>متریال</span>
            <span>{listHasYear ? "سال" : ""}</span>
            <span />
          </div>
          <ul className="divide-y divide-hair border-y border-hair">
            {listed.map((project) => {
              const category = categoryOf.get(project.categoryId);
              const cover = project.images[0];
              const materials = project.materials?.filter(Boolean) ?? [];
              const year = project.year?.trim() ? faNum(project.year.trim()) : "";
              return (
                <li key={project.id} data-ci={chapterOf.get(project.categoryId)} className="group/row">
                  <Link
                    href={projectHref(project.slug)}
                    className={`grid items-center gap-x-4 py-3.5 transition-colors duration-200 hover:bg-wash-hover/60 lg:gap-x-6 lg:px-2 ${LIST_COLS}`}
                  >
                    <span className="plate-photo aspect-square">
                      {cover ? (
                        <SmartImage image={cover} fill sizes="88px" frame={1} alt="" />
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <h3 className="type-card text-fg max-lg:text-[0.96875rem]">
                        <span className="u-reveal">
                          {query ? <Highlighted text={project.title} query={query} /> : project.title}
                        </span>
                      </h3>
                      <MaterialsLine
                        items={[category?.title ?? "", ...materials, year].filter(Boolean)}
                        className="mt-1 lg:hidden"
                      />
                    </span>
                    <span className="hidden text-small text-fg-2 lg:block">{category?.title}</span>
                    <span className="hidden lg:block">
                      <MaterialsLine items={materials} />
                    </span>
                    <span className="hidden text-small text-fg-2 lg:block">{year}</span>
                    <ArrowForwardIcon className="text-fg-3 transition-all duration-300 group-hover/row:text-walnut motion-safe:group-hover/row:-translate-x-1" />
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
