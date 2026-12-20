import type { Metadata } from "next";
import NotFoundView from "@/components/site/NotFoundView";
import SiteShell from "@/components/site/SiteShell";
import { SearchIndexProvider } from "@/components/site/search/SearchIndexContext";
import { getContent } from "@/lib/content";
import { buildSearchIndex } from "@/lib/search";

export const metadata: Metadata = {
  title: "این صفحه پیدا نشد",
};

/**
 * 404 for unknown URLs. It renders outside the (site) layout, so it brings
 * the public frame (SiteShell: header, footer, dark ground) itself.
 * notFound() inside the public site (e.g. a removed work) uses
 * (site)/not-found.tsx; both show NotFoundView.
 * Static: content is read at build time.
 */
export default async function NotFound() {
  const content = await getContent();
  const searchIndex = buildSearchIndex(content.projects, content.categories);
  return (
    <SearchIndexProvider index={searchIndex}>
      <SiteShell content={content}>
        <NotFoundView projects={content.projects} categories={content.categories} />
      </SiteShell>
    </SearchIndexProvider>
  );
}
