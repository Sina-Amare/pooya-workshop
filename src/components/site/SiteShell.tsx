import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import RouteProgress from "@/components/site/RouteProgress";
import { navCategories } from "@/lib/site-nav";
import type { SiteContent } from "@/lib/types";

interface Props {
  content: SiteContent;
  children: React.ReactNode;
}

/**
 * The public site's frame, shared by the (site) layout and the root 404:
 * the Warm Sunlit Atelier `.site` wrapper, skip link (first focusable),
 * Header, <main id="main"> and Footer.
 */
export default function SiteShell({ content, children }: Props) {
  const { settings } = content;
  const categories = navCategories(content);
  return (
    <div id="top" className="site">
      <RouteProgress />
      <a
        href="#main"
        data-skip-link=""
        className="absolute start-4 -top-24 z-[60] rounded-[3px] bg-brass px-5 py-2.5 font-display text-ui text-[#141210] shadow-float focus:top-4"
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
