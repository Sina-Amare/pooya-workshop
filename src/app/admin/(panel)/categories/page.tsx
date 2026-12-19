import type { Metadata } from "next";
import CategoriesManager from "@/components/admin/CategoriesManager";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "دسته‌ها" };

export default async function AdminCategoriesPage() {
  const content = await getContent();
  return (
    <CategoriesManager initialCategories={content.categories} projects={content.projects} />
  );
}
