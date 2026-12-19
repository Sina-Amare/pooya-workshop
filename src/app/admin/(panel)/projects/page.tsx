import type { Metadata } from "next";
import ProjectsManager from "@/components/admin/ProjectsManager";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "کارها" };

export default async function AdminProjectsPage() {
  const content = await getContent();
  return (
    <ProjectsManager initialProjects={content.projects} categories={content.categories} />
  );
}
