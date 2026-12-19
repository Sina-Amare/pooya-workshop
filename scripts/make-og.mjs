// Renders public/og.jpg (1200×630), the default link-preview image, from HTML
// with Playwright, in the site's v3 "dark cinematic atelier" look: the dark
// ground with its top spotlight, a real work photo on the left (fading into
// the ground, like the home hero), and on the right the Markazi Text wordmark
// «کارگاه پویا», the tagline and the four categories.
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
const TAGLINE = "ساخت کابینت و کمد دیواری در تهران";
const CATEGORIES = ["کابینت آشپزخانه", "کمد دیواری", "کافی‌بار", "پاتختی"];
const PHOTO = "works-photos/coffee-bar-neo-niche.webp"; // the home hero photo

const html = `<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>
@font-face { font-family: "Markazi Text"; font-weight: 400 700; src: url("${pub("fonts/markazi-text-arabic-wght-normal.woff2")}") format("woff2-variations"); }
@font-face { font-family: Vazirmatn; font-weight: 100 900; src: url("${pub("fonts/vazirmatn-arabic-wght-normal.woff2")}") format("woff2-variations"); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body {
  position: relative; overflow: hidden; color: #eee7db; font-family: Vazirmatn, sans-serif;
  background: radial-gradient(120% 70% at 70% 0%, #1d1915 0%, transparent 70%) no-repeat, #141210;
}
/* The photo: left 46%, full height, fading into the ground on its inner edge. */
.photo { position: absolute; inset: 0 auto 0 0; width: 552px; background: #221e1a; overflow: hidden;
  -webkit-mask-image: linear-gradient(to left, transparent 0, #000 22%); mask-image: linear-gradient(to left, transparent 0, #000 22%); }
.photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 38%; display: block; }
.text { position: absolute; inset: 0 0 0 auto; width: 648px; padding: 0 72px 0 40px;
  display: flex; flex-direction: column; justify-content: center; }
.mark { font-family: "Markazi Text", serif; font-weight: 600; font-synthesis: none; font-size: 148px; line-height: 1.05; letter-spacing: 0; }
.tag { margin-top: 18px; font-size: 30px; font-weight: 400; line-height: 1.6; color: #b3aca1; }
.cats { margin-top: 40px; padding-top: 22px; border-top: 1px solid #2e2924; font-size: 22px; line-height: 1.7; color: #958e84; }
.cats i { font-style: normal; color: #4a433b; margin: 0 .5em; }
</style></head>
<body>
  <div class="photo"><img src="${pub(PHOTO)}" alt=""></div>
  <div class="text">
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
