import type { ImageRef, SiteContent } from "./types";

/** The site's main navigation: header (desktop), mobile menu. */
export const MAIN_NAV = [
  { href: "/works", label: "نمونه‌کارها" },
  { href: "/about", label: "درباره‌ی من" },
  { href: "/contact", label: "تماس" },
] as const;

/** True when `href` is the current page or a page under it (/works/… → «نمونه‌کارها»). */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** A category as the menu and footer show it: name, link slug, number of works, a cover photo. */
export interface NavCategory {
  id: string;
  title: string;
  slug: string;
  count: number;
  /** The category's own cover, else the first photo of its first work. */
  cover: ImageRef | null;
}

/**
 * Categories that have at least one work, in the admin's order, with their
 * counts and covers. Shared by SiteShell (menu, footer) and any page that
 * lists categories with counts.
 */
export function navCategories(content: Pick<SiteContent, "categories" | "projects">): NavCategory[] {
  return content.categories.flatMap((c) => {
    const works = content.projects.filter((p) => p.categoryId === c.id);
    if (works.length === 0) return [];
    const cover = c.cover ?? works.find((p) => p.images[0])?.images[0] ?? null;
    return [{ id: c.id, title: c.title, slug: c.slug, count: works.length, cover }];
  });
}
