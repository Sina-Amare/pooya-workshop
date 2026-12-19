import type { Viewport } from "next";
import SiteShell from "@/components/site/SiteShell";
import { getContent } from "@/lib/content";

/** The public site is dark: the browser chrome matches the ground colour. */
export const viewport: Viewport = {
  themeColor: "#141210",
};

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getContent();
  return <SiteShell content={content}>{children}</SiteShell>;
}
