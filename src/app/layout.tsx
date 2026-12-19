import type { Metadata, Viewport } from "next";
import { getContent } from "@/lib/content";
import { siteDescription } from "@/lib/fa";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${settings.businessName} | ${settings.tagline}`,
      template: `%s | ${settings.businessName}`,
    },
    description: siteDescription(settings),
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: settings.businessName,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#f5f4f0",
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
