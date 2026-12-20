import type { Metadata, Viewport } from "next";
import { getContent } from "@/lib/content";
import { siteDescription } from "@/lib/fa";
import { siteUrl } from "@/lib/site-url";
import type { SiteSettings } from "@/lib/types";
import "./globals.css";

/**
 * The picture shown next to a shared link (Instagram DMs, WhatsApp, Telegram)
 * on every page except a work's own page, which shows that work's cover.
 * It is the photo set in the admin («عکس کنار لینک سایت», settings.heroImage)
 * or, when none is set, public/og.jpg (made by scripts/make-og.mjs).
 */
function linkPreviewImage(settings: SiteSettings) {
  const own = settings.heroImage;
  if (own) {
    return { url: own.src, width: own.width, height: own.height, alt: own.alt || settings.businessName };
  }
  return {
    url: "/og.jpg",
    width: 1200,
    height: 630,
    alt: "«کارگاه پویا»، کنار عکس کافی‌بار نئوکلاسیکی که پویا ساخته",
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  const image = linkPreviewImage(settings);
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${settings.businessName} | ${settings.tagline}`,
      template: `%s | ${settings.businessName}`,
    },
    description: siteDescription(settings),
    // Pages that set their own openGraph/twitter replace these objects whole,
    // so only work pages (with their cover) should do that.
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: settings.businessName,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

/* Dark velvet atelier theme color for public pages. */
export const viewport: Viewport = {
  themeColor: "#141210",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth">
      <body>
        <link
          rel="preload"
          href="/fonts/estedad-arabic-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/vazirmatn-arabic-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {children}
      </body>
    </html>
  );
}
