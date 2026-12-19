import type { Metadata } from "next";
import ProjectForm from "@/components/admin/ProjectForm";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "کار جدید" };

export default async function NewProjectPage() {
  const content = await getContent();
  // With no category yet, the form opens its own «دسته جدید» box.
  return <ProjectForm categories={content.categories} />;
}
