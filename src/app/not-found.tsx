import type { Metadata } from "next";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import NotFoundView from "@/components/site/NotFoundView";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "این صفحه پیدا نشد",
};

/**
 * 404 for unknown URLs. It renders outside the (site) layout, so it brings
 * the public header and footer itself. notFound() inside the public site
 * (e.g. a removed work) uses (site)/not-found.tsx; both show NotFoundView.
 * Static: content is read at build time.
 */
export default async function NotFound() {
  const { settings, categories, projects } = await getContent();
  return (
    <>
      <link
        rel="preload"
        href="/fonts/lalezar-arabic-400-normal.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <a
        href="#main"
        data-skip-link=""
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:rounded-[6px] focus:bg-ink focus:px-4 focus:py-2.5 focus:font-semibold focus:text-white"
      >
        رفتن به محتوای اصلی
      </a>
      <Header
        businessName={settings.businessName}
        phone={settings.phone}
        hours={settings.hours}
        categories={categories.map((c) => ({ title: c.title, slug: c.slug }))}
      />
      <main id="main" className="min-h-[60vh]">
        <NotFoundView projects={projects} categories={categories} />
      </main>
      <Footer settings={settings} categories={categories} />
    </>
  );
}
