// Renders public/og.jpg (1200×630), the default link-preview image, from HTML
// with Playwright, in the site's Dark Atelier look: velvet obsidian ground,
// real work photo on the left fading smoothly into the canvas, and on the right
// Estedad Variable wordmark «کارگاه پویا», the Lasht-e Nesha tagline, and the 4 categories.
// Usage: node scripts/make-og.mjs   (PW_CHROMIUM: optional Chromium path)
// Uses only files in public/, so it works offline. Keep the output < 200 KB.
import { chromium } from "@playwright/test";
import { statSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (p) => pathToFileURL(path.join(root, "public", p)).href;

// Text from the seed (src/lib/seed.ts): business name, tagline, category titles.
const NAME = "کارگاه پویا";
const TAGLINE = "طراحی و ساخت کابینت و دکور چوبی در لشت‌نشا، گیلان";
const CATEGORIES = ["کابینت آشپزخانه", "کمد دیواری", "کافی‌بار", "پاتختی"];
const PHOTO = "works-photos/coffee-bar-neo-niche.webp";

const html = `<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>
@font-face { font-family: "Estedad Variable"; font-weight: 300 800; src: url("${pub("fonts/estedad-arabic-wght-normal.woff2")}") format("woff2-variations"); }
@font-face { font-family: Vazirmatn; font-weight: 100 900; src: url("${pub("fonts/vazirmatn-arabic-wght-normal.woff2")}") format("woff2-variations"); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body {
  position: relative; overflow: hidden; color: #f2ece3; font-family: Vazirmatn, sans-serif;
  background: radial-gradient(120% 70% at 70% 0%, #1f1b16 0%, transparent 70%) no-repeat, #141210;
}
.photo { position: absolute; inset: 0 auto 0 0; width: 552px; background: #1e1b17; overflow: hidden;
  -webkit-mask-image: linear-gradient(to left, transparent 0, #000 22%); mask-image: linear-gradient(to left, transparent 0, #000 22%); }
.photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 38%; display: block; }
.text { position: absolute; inset: 0 0 0 auto; width: 648px; padding: 0 72px 0 40px;
  display: flex; flex-direction: column; justify-content: center; }
.eyebrow { display: inline-flex; align-items: center; gap: 12px; font-family: "Estedad Variable", sans-serif; font-size: 20px; font-weight: 500; color: #c8a87b; margin-bottom: 14px; }
.dot { display: inline-block; width: 8px; height: 8px; border-radius: 999px; background: #c8a87b; }
.mark { font-family: "Estedad Variable", sans-serif; font-weight: 700; font-synthesis: none; font-size: 92px; line-height: 1.25; letter-spacing: 0; color: #f2ece3; }
.tag { margin-top: 18px; font-size: 24px; font-weight: 400; line-height: 1.65; color: #b5aca0; }
.cats { margin-top: 38px; padding-top: 22px; border-top: 1px solid rgba(242, 236, 227, 0.14); font-family: "Estedad Variable", sans-serif; font-size: 21px; line-height: 1.7; color: #8f867b; }
.cats i { font-style: normal; color: #c8a87b; margin: 0 .55em; }
</style></head>
<body>
  <div class="photo"><img src="${pub(PHOTO)}" alt=""></div>
  <div class="text">
    <p class="eyebrow"><span class="dot"></span>بیش از ۱۰ سال سابقه</p>
    <p class="mark">${NAME}</p>
    <p class="tag">${TAGLINE}</p>
    <p class="cats">${CATEGORIES.join("<i>·</i>")}</p>
  </div>
</body></html>`;

const dir = mkdtempSync(path.join(tmpdir(), "og-"));
const file = path.join(dir, "og.html");
writeFileSync(file, html);

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const out = path.join(root, "public", "og.jpg");
await page.screenshot({ path: out, type: "jpeg", quality: 84 });
await browser.close();
console.log(`${out}: ${Math.round(statSync(out).size / 1024)} KB`);
