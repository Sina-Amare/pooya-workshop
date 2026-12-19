import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // The Cloudflare Workers demo build has no image optimizer; photos are
    // already web-optimized WebP, so serving them as-is is acceptable there.
    unoptimized: process.env.CF_BUILD === "1",
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "*.blob.vercel-storage.com" },
    ],
    // WebP only: AVIF encodes slowly on the first request, which visitors
    // saw as photos arriving late.
    formats: ["image/webp"],
    minimumCacheTTL: 2678400, // 31 days
    // Few, well-spaced widths so phones get small files and caches stay warm.
    deviceSizes: [640, 828, 1080, 1280, 1600],
    imageSizes: [96, 128, 256, 384],
    // next/image uses 75 when no quality is given.
    qualities: [60, 75, 85],
  },
};

export default nextConfig;
