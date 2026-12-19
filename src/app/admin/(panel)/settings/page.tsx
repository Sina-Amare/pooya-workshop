import type { Metadata } from "next";
import SettingsForm from "@/components/admin/SettingsForm";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "تماس و معرفی" };

export default async function AdminSettingsPage() {
  const content = await getContent();
  return <SettingsForm settings={content.settings} />;
}
