import type { Metadata } from "next";
import NotFoundView from "@/components/site/NotFoundView";
import SiteShell from "@/components/site/SiteShell";
import { getContent } from "@/lib/content";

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
  return (
    <SiteShell content={content}>
      <NotFoundView projects={content.projects} categories={content.categories} />
    </SiteShell>
  );
}
