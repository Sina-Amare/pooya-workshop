/** Public URLs in one place, so a route or query change happens once. */

/** The works page filtered to one category (a link people share from Instagram). */
export function categoryHref(slug: string): string {
  return `/works?cat=${encodeURIComponent(slug)}`;
}

/** One work's page. */
export function projectHref(slug: string): string {
  return `/works/${encodeURIComponent(slug)}`;
}
