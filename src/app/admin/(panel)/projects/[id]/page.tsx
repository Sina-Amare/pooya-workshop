import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectForm from "@/components/admin/ProjectForm";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "ویرایش کار" };

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const content = await getContent();
  const project = content.projects.find((p) => p.id === id);
  if (!project) notFound();

  return <ProjectForm categories={content.categories} project={project} />;
}
