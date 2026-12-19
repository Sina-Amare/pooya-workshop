/**
 * Public base URL of the site, used for metadata, the sitemap and robots.txt.
 * Order: explicit NEXT_PUBLIC_SITE_URL, then Vercel's production domain
 * (set automatically on Vercel at build and run time), then localhost.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
