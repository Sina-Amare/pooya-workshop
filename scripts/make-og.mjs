// Renders public/og.jpg (1200×630), the default link-preview image, from HTML
// with Playwright: plaster wall, the blue enamel plaque with «پویا چوب» in
// Lalezar, Pooya's portrait on one side and a real work photo on the other.
// Usage: node scripts/make-og.mjs   (PW_CHROMIUM: optional Chromium path)
// Uses only files in public/, so it works offline. Keep the output < 200 KB.
import { chromium } from "@playwright/test";
import { statSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (p) => pathToFileURL(path.join(root, "public", p)).href;

const html = `<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>
@font-face { font-family: Lalezar; src: url("${pub("fonts/lalezar-arabic-400-normal.woff2")}") format("woff2"); }
@font-face { font-family: Vazirmatn; font-weight: 100 900; src: url("${pub("fonts/vazirmatn-arabic-wght-normal.woff2")}") format("woff2-variations"); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body {
  background: #f5f4f0; color: #151619; font-family: Vazirmatn, sans-serif;
  display: grid; grid-template-columns: 372px 1fr 372px; overflow: hidden;
}
.photo { position: relative; overflow: hidden; background: #eae8e2; }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.portrait img { object-position: 50% 22%; }
.middle { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 24px; text-align: center; }
.plaque {
  width: 400px; padding: 26px 0 30px; border-radius: 20px; background: #1e4c9a; color: #fff;
  box-shadow: inset 0 0 0 10px #1e4c9a, inset 0 0 0 14px #fff;
  display: flex; flex-direction: column; align-items: center;
}
.plaque small { font-size: 22px; font-weight: 600; line-height: 1.4; }
.plaque strong { font-family: Lalezar, Vazirmatn, sans-serif; font-weight: 400; font-synthesis: none; font-size: 104px; line-height: 1.05; margin-top: 2px; }
.line { margin-top: 34px; font-size: 27px; font-weight: 800; line-height: 1.5; }
.cats { margin-top: 10px; font-size: 20px; font-weight: 500; line-height: 1.6; color: #45474d; }
</style></head>
<body>
  <div class="photo portrait"><img src="${pub("works-photos/portrait-pooya.webp")}" alt=""></div>
  <div class="middle">
    <div class="plaque"><small>کارگاه نجاری</small><strong>پویا چوب</strong></div>
    <p class="line">ساخت کابینت و کمد دیواری در تهران</p>
    <p class="cats">کابینت آشپزخانه · کمد دیواری · کافی‌بار · پاتختی</p>
  </div>
  <div class="photo"><img src="${pub("works-photos/kitchen-shaker-wood.webp")}" alt=""></div>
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
