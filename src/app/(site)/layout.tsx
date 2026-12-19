import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { getContent } from "@/lib/content";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getContent();
  const { settings } = content;
  return (
    <>
      {/* Lalezar (wordmark, H1s, plaque digits) is on every public page; React hoists this into <head>. */}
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
        categories={content.categories.map((c) => ({ title: c.title, slug: c.slug }))}
      />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer settings={settings} categories={content.categories} />
    </>
  );
}
