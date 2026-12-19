import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { navCategories } from "@/lib/site-nav";
import type { SiteContent } from "@/lib/types";

interface Props {
  content: SiteContent;
  children: React.ReactNode;
}

/**
 * The public site's frame, shared by the (site) layout and the root 404:
 * the dark `.site` wrapper (ground + top glow; it also turns html/body dark
 * through :root:has(.site)), the Markazi preload, the skip link (first
 * focusable), Header, <main id="main"> and Footer.
 */
export default function SiteShell({ content, children }: Props) {
  const { settings } = content;
  const categories = navCategories(content);
  return (
    <div className="site">
      {/* Display face on every public page; React hoists this into <head>. */}
      <link
        rel="preload"
        href="/fonts/markazi-text-arabic-wght-normal.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <a
        href="#main"
        data-skip-link=""
        className="absolute start-4 -top-24 z-[60] bg-fg px-4 py-2 text-ui leading-loose text-ground focus:top-4"
      >
        رفتن به محتوای اصلی
      </a>
      <Header
        businessName={settings.businessName}
        phone={settings.phone}
        instagram={settings.instagram}
        categories={categories}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
