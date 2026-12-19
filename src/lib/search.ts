/*
 * Site search: a small, pure, dependency-free matcher for 20–200 works.
 *
 * Persian text is typed many ways (Arabic ي/ك from some keyboards, ZWNJ or a
 * space or a hyphen in «کافی‌بار», Persian or Latin digits), so the query and
 * every field are normalised the same way first, then each query word must
 * match the START of some word in the work (prefix match; «کم» finds «کمد»).
 * Results are ranked: title > category > materials > summary / description.
 */

import type { Category, ImageRef, Project } from "./types";

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g; // harakat, superscript alef, Quranic marks, tatweel
const SEPARATORS = /[\u200C\u200D\u200E\u200F\u00A0\-_‐-―/\\.,،؛;:!?؟«»"'()[\]{}]+/g;

/** One canonical form for matching: «كافي‌بار» → «کافی بار», «۲» → «2», «MDF» → «mdf». */
export function normalizeFa(text: string): string {
  return (text ?? "")
    .normalize("NFC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ۀة]/g, "ه")
    .replace(/[أإآ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase()
    .replace(SEPARATORS, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The query's words, normalised (empty for a blank query). */
export function queryTerms(query: string): string[] {
  const n = normalizeFa(query);
  return n ? Array.from(new Set(n.split(" "))) : [];
}

/** What the search needs to know about a work (also the header's compact index). */
export interface SearchDoc {
  slug: string;
  title: string;
  /** Catalogue number (1-based, 0 = none). */
  n: number;
  categoryTitle: string;
  categorySlug: string;
  materials: string[];
  /** A short summary (the index trims it). */
  summary: string;
  /** Long description (works page only; omitted in the header index). */
  description?: string;
  thumb?: ImageRef;
}

/** Field weights: a hit in the title counts most. */
const WEIGHTS = { title: 100, category: 40, materials: 20, text: 6 } as const;

interface Prepared {
  title: string[];
  category: string[];
  materials: string[];
  text: string[];
  /** Whole normalised title (for phrase bonus). */
  titleLine: string;
}

const words = (s: string) => {
  const n = normalizeFa(s);
  return n ? n.split(" ") : [];
};

function prepare(doc: SearchDoc): Prepared {
  return {
    title: words(doc.title),
    category: words(doc.categoryTitle),
    materials: doc.materials.flatMap(words),
    text: words(`${doc.summary} ${doc.description ?? ""}`),
    titleLine: normalizeFa(doc.title),
  };
}

/** Score of one term in one list of words: exact word 1, prefix .7, joined words (e.g. «کافیبار») .6, else 0. */
function termIn(term: string, list: string[]): number {
  let best = 0;
  for (const w of list) {
    if (w === term) return 1;
    if (w.startsWith(term)) best = Math.max(best, 0.7);
  }
  if (best === 0 && term.length >= 3) {
    // «کافیبار» typed without any separator: compare against neighbours joined.
    for (let i = 0; i < list.length - 1; i++) {
      if ((list[i] + list[i + 1]).startsWith(term)) {
        best = 0.6;
        break;
      }
    }
  }
  return best;
}

/** Score a prepared doc against the query terms; 0 = no match (every term must hit somewhere). */
function scoreDoc(p: Prepared, terms: string[], phrase: string): number {
  let total = 0;
  for (const t of terms) {
    const s =
      Math.max(
        termIn(t, p.title) * WEIGHTS.title,
        termIn(t, p.category) * WEIGHTS.category,
        termIn(t, p.materials) * WEIGHTS.materials,
        termIn(t, p.text) * WEIGHTS.text,
      ) || 0;
    if (s === 0) return 0;
    total += s;
  }
  if (terms.length > 1 && p.titleLine.includes(phrase)) total += 50;
  if (p.titleLine.startsWith(phrase)) total += 10;
  return total;
}

/** Search docs (any SearchDoc list). Returns them ranked, best first; ties keep catalogue order. */
export function searchDocs<T extends SearchDoc>(docs: T[], query: string): T[] {
  const terms = queryTerms(query);
  if (terms.length === 0) return docs.slice();
  const phrase = terms.join(" ");
  return docs
    .map((doc, i) => ({ doc, i, s: scoreDoc(prepare(doc), terms, phrase) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.doc);
}

/** A work as a search doc (full text, used on the works page). */
export function toSearchDoc(project: Project, category: Category | undefined, n: number): SearchDoc {
  return {
    slug: project.slug,
    title: project.title,
    n,
    categoryTitle: category?.title ?? "",
    categorySlug: category?.slug ?? "",
    materials: (project.materials ?? []).filter(Boolean),
    summary: project.summary ?? "",
    description: project.description ?? "",
    thumb: project.images[0],
  };
}

/**
 * `searchProjects(projects, categories, query)`: the works that match, ranked
 * (title > category title > materials > summary and description).
 * An empty query returns every work in catalogue order.
 */
export function searchProjects(projects: Project[], categories: Category[], query: string): Project[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const docs = projects.map((p, i) => ({ ...toSearchDoc(p, byId.get(p.categoryId), i + 1), project: p }));
  return searchDocs(docs, query).map((d) => d.project);
}

/** Trim a summary for the compact index: first ~90 characters, on a word boundary. */
function short(text: string | undefined, max = 90): string {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), 40))}…`;
}

/** Compact thumbnail ref (no blur placeholder: it is large and not needed at 48px). */
function thumbOf(image?: ImageRef): ImageRef | undefined {
  if (!image) return undefined;
  const { src, width, height, focus } = image;
  return focus ? { src, width, height, focus } : { src, width, height };
}

/** The small index sent to every page for the header search (no descriptions). */
export function buildSearchIndex(projects: Project[], categories: Category[]): SearchDoc[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return projects.map((p, i) => {
    const c = byId.get(p.categoryId);
    return {
      slug: p.slug,
      title: p.title,
      n: i + 1,
      categoryTitle: c?.title ?? "",
      categorySlug: c?.slug ?? "",
      materials: (p.materials ?? []).filter(Boolean),
      summary: short(p.summary),
      thumb: thumbOf(p.images[0]),
    };
  });
}

/** The most common materials across works (for suggestion chips), most used first. */
export function topMaterials(docs: Pick<SearchDoc, "materials">[], limit = 6): string[] {
  const counts = new Map<string, number>();
  const order: string[] = [];
  for (const d of docs) {
    for (const m of d.materials) {
      const key = m.trim();
      if (!key) continue;
      if (!counts.has(key)) order.push(key);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return order
    .map((m, i) => ({ m, i, c: counts.get(m) ?? 0 }))
    .sort((a, b) => b.c - a.c || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.m);
}

/**
 * Split a title into parts for highlighting: each part says whether it is a
 * word that starts with a query term. Works on the ORIGINAL text, so
 * ZWNJ, Arabic letters and digits stay as they were written.
 */
export function highlightParts(text: string, query: string): { text: string; hit: boolean }[] {
  const terms = queryTerms(query);
  if (!terms.length || !text) return [{ text, hit: false }];
  // Walk word by word (split on whitespace/ZWNJ/hyphen, keeping separators).
  const tokens = text.split(/([\s\u200C\-‐-―،,]+)/);
  const parts: { text: string; hit: boolean }[] = [];
  for (const tok of tokens) {
    if (!tok) continue;
    const norm = normalizeFa(tok);
    const term = norm && !/^\s+$/.test(tok) ? terms.find((t) => norm.startsWith(t)) : undefined;
    if (!term) {
      parts.push({ text: tok, hit: false });
      continue;
    }
    // The whole word is marked (cutting inside a word would break the joined letters).
    parts.push({ text: tok, hit: true });
  }
  return parts;
}
