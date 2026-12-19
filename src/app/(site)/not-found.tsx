import type { Metadata } from "next";
import NotFoundView from "@/components/site/NotFoundView";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "این صفحه پیدا نشد",
};

/** notFound() inside the public site (e.g. a removed work): rendered within the site layout. */
export default async function NotFound() {
  const { projects, categories } = await getContent();
  return <NotFoundView projects={projects} categories={categories} />;
}
