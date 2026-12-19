import type { Viewport } from "next";
import SiteShell from "@/components/site/SiteShell";
import { SearchIndexProvider } from "@/components/site/search/SearchIndexContext";
import { getContent } from "@/lib/content";
import { buildSearchIndex } from "@/lib/search";

/** The public site is dark: the browser chrome matches the ground colour. */
export const viewport: Viewport = {
  themeColor: "#141210",
};

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getContent();
  // A compact index for the header search (slug, title, number, category,
  // materials, a short summary, the thumbnail): a few KB for every page.
  const searchIndex = buildSearchIndex(content.projects, content.categories);
  return (
    <SearchIndexProvider index={searchIndex}>
      <SiteShell content={content}>{children}</SiteShell>
    </SearchIndexProvider>
  );
}
