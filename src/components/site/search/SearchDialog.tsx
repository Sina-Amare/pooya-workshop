"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowForwardIcon, CloseIcon, SearchIcon } from "@/components/site/SiteIcons";
import SmartImage from "@/components/site/SmartImage";
import { catalogueLabel } from "@/lib/catalogue";
import { faNum } from "@/lib/fa";
import { projectHref } from "@/lib/routes";
import { highlightParts, searchDocs, topMaterials, type SearchDoc } from "@/lib/search";

/** Everything that can take focus inside the dialog (for the focus trap). */
const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

/** At most this many instant results; the rest are one tap away on /works?q=… */
const MAX_RESULTS = 8;

/** /works?q=… (or /works for an empty query). */
export function worksSearchHref(query: string): string {
  const q = query.trim();
  return q ? `/works?q=${encodeURIComponent(q)}` : "/works";
}

/** A title with the words that match the query marked (brass underline). */
export function Highlighted({ text, query }: { text: string; query: string }) {
  const parts = highlightParts(text, query);
  return (
    <>
      {parts.map((p, i) =>
        p.hit ? (
          <mark key={i} className="search-mark">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

/** Suggestion chips: categories first, then the most used materials. Tapping one searches for it. */
export function SuggestionChips({
  categories,
  materials,
  onPick,
}: {
  categories: string[];
  materials: string[];
  onPick: (term: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      {categories.length > 0 && (
        <div>
          <p className="mb-2 text-caption text-fg-3">دسته‌ها</p>
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c}>
                <button type="button" className="search-chip" onClick={() => onPick(c)}>
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {materials.length > 0 && (
        <div>
          <p className="mb-2 text-caption text-fg-3">متریال‌ها</p>
          <ul className="flex flex-wrap gap-2">
            {materials.map((m) => (
              <li key={m}>
                <button type="button" className="search-chip" onClick={() => onPick(m)}>
                  {m}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

interface Props {
  index: SearchDoc[];
  onClose: () => void;
}

/**
 * The header search: a full-screen sheet on phones, a centred panel from md.
 * Instant results as you type (thumbnail, brass catalogue number, title,
 * category · materials); ↑/↓ move, Enter opens the selected work or, with
 * nothing selected, the works page filtered by the query. The parent mounts
 * it only while open and handles inert / scroll lock / focus return.
 */
export default function SearchDialog({ index, onClose }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const titleId = useId();

  const results = useMemo(() => (query.trim() ? searchDocs(index, query) : []), [index, query]);
  const shown = results.slice(0, MAX_RESULTS);
  const categories = useMemo(
    () => Array.from(new Set(index.map((d) => d.categoryTitle).filter(Boolean))),
    [index],
  );
  const materials = useMemo(() => topMaterials(index, 6), [index]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // A new query starts with nothing selected.
  useEffect(() => {
    setSelected(-1);
  }, [query]);

  // Keep the selected row in view.
  useEffect(() => {
    if (selected < 0) return;
    document.getElementById(`${listId}-${selected}`)?.scrollIntoView({ block: "nearest" });
  }, [selected, listId]);

  // Escape closes; Tab cycles inside the dialog.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialogRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function go(href: string) {
    onClose();
    router.push(href);
  }

  function onInputKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      if (!shown.length) return;
      e.preventDefault();
      setSelected((s) => (s + 1) % shown.length);
    } else if (e.key === "ArrowUp") {
      if (!shown.length) return;
      e.preventDefault();
      setSelected((s) => (s <= 0 ? shown.length - 1 : s - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selected >= 0 && shown[selected]) go(projectHref(shown[selected].slug));
      else go(worksSearchHref(query));
    }
  }

  function pick(term: string) {
    setQuery(term);
    inputRef.current?.focus();
  }

  const q = query.trim();
  const status = !q
    ? ""
    : results.length
      ? results.length > MAX_RESULTS
        ? `${faNum(results.length)} کار پیدا شد. ${faNum(MAX_RESULTS)} کار اول اینجاست.`
        : `${faNum(results.length)} کار پیدا شد.`
      : "چیزی پیدا نشد.";

  return (
    <div
      className="search-backdrop fixed inset-0 z-50 md:bg-scrim md:backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="search-panel flex h-full flex-col bg-ground-deep text-fg md:mx-auto md:mt-[10vh] md:h-auto md:max-h-[78vh] md:w-[min(44rem,calc(100vw-4rem))] md:border md:border-hair md:shadow-[0_24px_80px_rgb(0_0_0/0.55)]"
      >
        <h2 id={titleId} className="sr-only">
          جستجو در نمونه‌کارها
        </h2>

        {/* Field row */}
        <div className="flex shrink-0 items-center gap-3 border-b border-hair ps-margin pe-2 md:ps-6">
          <SearchIcon size={22} className="text-brass" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="مثلاً کمد، گردو، کافی‌بار…"
            aria-label="جستجو در نمونه‌کارها"
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={selected >= 0 ? `${listId}-${selected}` : undefined}
            className="search-input h-16 min-w-0 flex-1 bg-transparent font-display text-[1.625rem] leading-none text-fg placeholder:text-fg-3 focus:outline-none md:h-20 md:text-[2rem]"
          />
          {query && (
            <button
              type="button"
              onClick={() => pick("")}
              className="inline-flex min-h-11 items-center px-2 text-caption text-fg-3 transition-colors hover:text-fg"
            >
              پاک کردن
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جستجو"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-ui text-fg-2 transition-colors hover:text-fg"
          >
            <span className="max-md:hidden">بستن</span>
            <CloseIcon size={20} />
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {status}
        </p>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-margin py-6 md:px-6">
          {!q && (
            <>
              <p className="mb-6 max-w-[48ch] text-small leading-loose text-fg-2">
                اسم کار، دسته یا متریال را بنویسید، یا یکی از این‌ها را بزنید:
              </p>
              <SuggestionChips categories={categories} materials={materials} onPick={pick} />
            </>
          )}

          {q && shown.length > 0 && (
            <>
              <p aria-hidden="true" className="mb-2 text-caption text-fg-3">
                {status}
              </p>
              <ul id={listId} role="listbox" aria-label="نتایج" className="-mx-2">
                {shown.map((doc, i) => {
                  const active = i === selected;
                  return (
                    <li key={doc.slug} role="presentation">
                      <Link
                        id={`${listId}-${i}`}
                        role="option"
                        aria-selected={active}
                        tabIndex={-1}
                        href={projectHref(doc.slug)}
                        onClick={onClose}
                        onMouseMove={() => setSelected(i)}
                        className={`search-row group flex items-center gap-4 border-s-2 py-2.5 ps-2 pe-2 ${
                          active ? "border-brass bg-raised" : "border-transparent"
                        }`}
                      >
                        <span className="media aspect-[4/5] w-12 shrink-0 md:w-14">
                          {doc.thumb ? (
                            <SmartImage image={doc.thumb} fill sizes="56px" frame={4 / 5} alt="" />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-[1.3125rem] leading-[1.35] text-fg">
                            {doc.n > 0 && (
                              <span aria-hidden="true" className="idx me-[0.6em] align-[0.25em]">
                                {catalogueLabel(doc.n)}
                              </span>
                            )}
                            <Highlighted text={doc.title} query={q} />
                          </span>
                          <span className="block truncate text-caption leading-[1.7] text-fg-3">
                            {[doc.categoryTitle, ...doc.materials].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <ArrowForwardIcon
                          className={`shrink-0 transition-colors ${active ? "text-brass" : "text-fg-3"}`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {q && shown.length === 0 && (
            <div className="pt-2">
              <p className="font-display text-[1.5rem] leading-[1.4] text-fg">
                برای «{q}» چیزی پیدا نشد.
              </p>
              <p className="mt-2 mb-6 text-small leading-loose text-fg-2">
                یکی از این‌ها را امتحان کنید:
              </p>
              <SuggestionChips categories={categories} materials={materials} onPick={pick} />
            </div>
          )}
        </div>

        {/* Foot */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-hair px-margin pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-6">
          <Link
            href={worksSearchHref(query)}
            onClick={onClose}
            className="group inline-flex min-h-11 items-center gap-2 text-ui text-fg-2 transition-colors hover:text-fg"
          >
            <span className="u-reveal">همه‌ی نتایج در صفحه‌ی نمونه‌کارها</span>
            <ArrowForwardIcon size={18} className="text-brass" />
          </Link>
          <span aria-hidden="true" className="hidden text-caption text-fg-3 md:inline">
            ↑ ↓ برای انتخاب، Enter برای باز کردن
          </span>
        </div>
      </div>
    </div>
  );
}
