import { naturalRatio } from "./catalogue";
import type { ImageRef, Project, SiteContent } from "./types";

/* Which works the home page shows, and where (spec §8.1, §5.6). Pure and
   data-driven: whatever the owner adds, marks «در صفحه اول هم باشد» or
   uploads (any photo shape), the page fills the same editorial modules. */

export type HomeModule =
  | { kind: "feature"; works: [Project] }
  | { kind: "pair"; works: Project[] }
  | { kind: "diptych"; works: [Project, Project] }
  | { kind: "trio"; works: Project[] };

export interface HomeSelection {
  /** The work whose first photo is the hero (null when no work has a photo). */
  hero: Project | null;
  /** The hero photo (the hero work's first photo, else settings.heroImage). */
  heroImage: ImageRef | null;
  /** «چند نمونه کار», in page order. */
  modules: HomeModule[];
}

/** How many works the modules hold at most (feature 1 + pair 2 + diptych 2 + trio 3). */
export const HOME_PICKS = 8;

const cover = (p: Project) => p.images[0];
const hasPhoto = (p: Project) => Boolean(cover(p)?.src);

/**
 * How badly a photo fits the hero frame (about 4:5): the log distance from
 * 4:5, plus a penalty for small files that would be upscaled.
 */
function heroCost(img: ImageRef): number {
  const tall = (img.height || 5) / (img.width || 4);
  return Math.abs(Math.log(tall / 1.25)) + (img.width < 900 ? 1 : 0);
}

const newestFirst = (a: Project, b: Project) =>
  (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

/**
 * The modules for n picks, so a short list still makes a calm page:
 * 8+ feature, pair, diptych, trio · 7 feature, pair, diptych, pair ·
 * 6 feature, pair, trio · 5 feature, pair, diptych · 4 feature, trio ·
 * 3 feature, pair · 2 pair · 1 feature.
 */
function plan(n: number): HomeModule["kind"][] {
  if (n >= 8) return ["feature", "pair", "diptych", "trio"];
  const plans: Record<number, HomeModule["kind"][]> = {
    7: ["feature", "pair", "diptych", "pair"],
    6: ["feature", "pair", "trio"],
    5: ["feature", "pair", "diptych"],
    4: ["feature", "trio"],
    3: ["feature", "pair"],
    2: ["pair"],
    1: ["feature"],
  };
  return plans[n] ?? [];
}

const SIZE: Record<HomeModule["kind"], number> = { feature: 1, pair: 2, diptych: 2, trio: 3 };

/** Reorder so two works of the same category are not side by side when it can be avoided. */
function spreadCategories(works: Project[]): Project[] {
  const out: Project[] = [];
  const rest = [...works];
  while (rest.length > 0) {
    const prev = out[out.length - 1];
    const i = rest.findIndex((p) => !prev || p.categoryId !== prev.categoryId);
    out.push(...rest.splice(i === -1 ? 0 : i, 1));
  }
  return out;
}

/**
 * The trio's order: on phones the first two share a row and the third runs
 * the full width, so a landscape or square photo goes third (it would be tiny
 * in a half-width column); otherwise works of one category are kept apart.
 */
function trioOrder(works: Project[]): Project[] {
  const widest = works.reduce((a, b) => (naturalRatio(cover(b)) > naturalRatio(cover(a)) ? b : a));
  if (works.length === 3 && naturalRatio(cover(widest)) >= 1) {
    return [...spreadCategories(works.filter((p) => p !== widest)), widest];
  }
  return spreadCategories(works);
}

export function homeSelection(content: Pick<SiteContent, "projects" | "categories" | "settings">): HomeSelection {
  const works = content.projects.filter(hasPhoto);
  const featured = works.filter((p) => p.featured);

  // Hero: the featured photo that fits the hero frame best (least cropped).
  const heroPool = featured.length > 0 ? featured : works;
  const hero = heroPool.reduce<Project | null>(
    (best, p) => (!best || heroCost(cover(p)) < heroCost(cover(best)) ? p : best),
    null,
  );
  const heroImage = hero ? cover(hero) : (content.settings.heroImage ?? null);

  // Picks: the other featured works first (admin order), then the newest of
  // the least-shown category in turn, so every kind of work appears.
  const picks = featured.filter((p) => p !== hero).slice(0, HOME_PICKS);
  const shown = new Map<string, number>();
  for (const p of [hero, ...picks]) if (p) shown.set(p.categoryId, (shown.get(p.categoryId) ?? 0) + 1);
  const queues = content.categories
    .map((c) => ({
      id: c.id,
      queue: works
        .filter((p) => p.categoryId === c.id && !p.featured && p !== hero)
        .sort(newestFirst),
    }))
    .filter((q) => q.queue.length > 0);
  // Works whose category is missing still count (they go last).
  const orphans = works
    .filter((p) => !p.featured && p !== hero && !content.categories.some((c) => c.id === p.categoryId))
    .sort(newestFirst);
  while (picks.length < HOME_PICKS && queues.some((q) => q.queue.length > 0)) {
    const open = queues.filter((q) => q.queue.length > 0);
    const next = open.reduce((a, b) => ((shown.get(b.id) ?? 0) < (shown.get(a.id) ?? 0) ? b : a));
    const p = next.queue.shift()!;
    picks.push(p);
    shown.set(next.id, (shown.get(next.id) ?? 0) + 1);
  }
  while (picks.length < HOME_PICKS && orphans.length > 0) picks.push(orphans.shift()!);

  // Lay the picks into modules. The diptych (two frames edge to edge) takes
  // the two widest photos still unplaced: it is the page's wide moment.
  const pool = [...picks];
  const modules: HomeModule[] = [];
  for (const kind of plan(pool.length)) {
    if (kind === "diptych") {
      const widest = [...pool]
        .sort((a, b) => naturalRatio(cover(b)) - naturalRatio(cover(a)))
        .slice(0, 2);
      // Keep the list order (featured / newest first) inside the module.
      const two = pool.filter((p) => widest.includes(p)) as [Project, Project];
      for (const p of two) pool.splice(pool.indexOf(p), 1);
      modules.push({ kind, works: two });
    } else {
      const taken = pool.splice(0, SIZE[kind]);
      modules.push({ kind, works: kind === "trio" ? trioOrder(taken) : taken } as HomeModule);
    }
  }

  return { hero, heroImage, modules };
}

/**
 * Up to `limit` works for a "you might be looking for" row (404): featured
 * first, then the newest, one per category in turn.
 */
export function suggestedWorks(content: Pick<SiteContent, "projects" | "categories">, limit = 4): Project[] {
  const works = content.projects.filter(hasPhoto);
  const out = works.filter((p) => p.featured).slice(0, limit);
  const rest = works.filter((p) => !out.includes(p)).sort(newestFirst);
  while (out.length < limit && rest.length > 0) {
    const used = new Set(out.map((p) => p.categoryId));
    const i = rest.findIndex((p) => !used.has(p.categoryId));
    out.push(...rest.splice(i === -1 ? 0 : i, 1));
  }
  return spreadCategories(out);
}
