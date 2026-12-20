// Interaction probe for the public site.
// Usage: node scripts/probe-interactions.mjs [baseUrl]   (default http://localhost:3000)
// PW_CHROMIUM: optional path to a Chromium binary (e.g. a pre-installed one).
import { chromium } from "@playwright/test";

const base = (process.argv[2] || "http://localhost:3000").replace(/\/+$/, "");
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const out = [];
const ok = (n) => out.push(`PASS ${n}`);
const bad = (n, e) => out.push(`FAIL ${n}: ${e}`);
const firstLine = (e) => String(e?.message ?? e).split("\n")[0];

const WORK = "آشپزخانه-مدرن-با-جزیره-چوبی";
const workUrl = `${base}/works/${encodeURIComponent(WORK)}`;
const faToEn = (s) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

// ---- Phone: menu, no sticky contact bar ----
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base, { waitUntil: "networkidle" });

  try {
    await page.click('button[aria-label="باز کردن منو"]');
    await page.waitForSelector('nav[aria-label="منوی موبایل"]', { timeout: 4000 });
    const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
    if (bodyOverflow !== "hidden") throw new Error("body scroll not locked");
    const mainInert = await page.evaluate(() => document.querySelector("main")?.hasAttribute("inert"));
    if (!mainInert) throw new Error("page behind the menu is not inert");
    await page.keyboard.press("Escape");
    await page.waitForSelector('nav[aria-label="منوی موبایل"]', { state: "detached", timeout: 4000 });
    await page.click('button[aria-label="باز کردن منو"]');
    await page.click('nav[aria-label="منوی موبایل"] >> text=نمونه‌کارها');
    await page.waitForURL("**/works", { timeout: 8000 });
    const menuGone = await page.locator('nav[aria-label="منوی موبایل"]').count();
    if (menuGone > 0) throw new Error("menu did not close after navigation");
    const unlocked = await page.evaluate(() => document.body.style.overflow === "");
    if (!unlocked) throw new Error("body scroll still locked after navigation");
    ok("mobile menu open/Escape/navigate/close");
  } catch (e) {
    bad("mobile menu", firstLine(e));
  }

  // Portfolio, not sales: no contact bar pinned to the screen while scrolling.
  try {
    for (const path of ["/", `/works/${encodeURIComponent(WORK)}`]) {
      await page.goto(base + path, { waitUntil: "networkidle" });
      await page.evaluate(() => window.scrollTo(0, 900));
      await page.waitForTimeout(400);
      const pinned = await page.evaluate(() =>
        Array.from(document.querySelectorAll("body *"))
          .filter((el) => {
            const pos = getComputedStyle(el).position;
            if (pos !== "fixed" && pos !== "sticky") return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.bottom > innerHeight - 4;
          })
          .filter((el) => el.querySelector('a[href^="tel:"], a[href*="wa.me"]'))
          .map((el) => el.tagName),
      );
      if (pinned.length) throw new Error(`${path}: pinned contact element(s) ${pinned.join(",")}`);
    }
    ok("no sticky contact bar on phones");
  } catch (e) {
    bad("no sticky contact bar", firstLine(e));
  }

  // Hero portrait spans full viewport width even on shorter mobile screens (where max-h-[54svh] clamps height)
  try {
    await page.setViewportSize({ width: 390, height: 667 });
    await page.goto(base, { waitUntil: "networkidle" });
    const box = await page.evaluate(() => {
      const r = document.querySelector("main img")?.parentElement?.getBoundingClientRect();
      return r ? { left: Math.round(r.left), right: Math.round(r.right), winW: window.innerWidth } : null;
    });
    if (!box || box.left !== 0 || box.right !== box.winW) {
      throw new Error(`hero portrait gap: ${JSON.stringify(box)}`);
    }
    ok("hero portrait fills full phone width on short viewports");
  } catch (e) {
    bad("hero portrait mobile width", firstLine(e));
  }
  await page.close();
}

// ---- Work page: share button (copy-link fallback and Web Share) ----
{
  // No Web Share API (desktop browsers, some in-app browsers): the link is copied.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await ctx.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "share", { value: undefined, configurable: true });
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
  });
  const page = await ctx.newPage();
  try {
    await page.goto(workUrl, { waitUntil: "networkidle" });
    const hasShare = await page.evaluate(() => typeof navigator.share);
    if (hasShare !== "undefined") throw new Error(`navigator.share is ${hasShare}`);
    await page.click('button:has-text("اشتراک‌گذاری")');
    const status = page.locator('[role="status"]').filter({ hasText: /کپی/ });
    await status.waitFor({ timeout: 4000 });
    const message = (await status.innerText()).trim();
    if (!/کپی شد/.test(message) || /نشد/.test(message)) throw new Error(`message «${message}»`);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    const expected = page.url().split("#")[0];
    if (copied !== expected) throw new Error(`clipboard «${copied}» ≠ «${expected}»`);
    ok(`share button without Web Share copies the link («${message}»)`);
  } catch (e) {
    bad("share copy-link fallback", firstLine(e));
  }
  await ctx.close();

  // With Web Share (phones): the share sheet gets this page's title and URL.
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx2.addInitScript(() => {
    window.__shared = null;
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data) => {
        window.__shared = data;
      },
    });
  });
  const page2 = await ctx2.newPage();
  try {
    await page2.goto(workUrl, { waitUntil: "networkidle" });
    await page2.click('button:has-text("اشتراک‌گذاری")');
    await page2.waitForFunction(() => window.__shared !== null, null, { timeout: 4000 });
    const shared = await page2.evaluate(() => window.__shared);
    if (shared.url !== page2.url().split("#")[0]) throw new Error(`url ${shared.url}`);
    if (!shared.title || !shared.title.includes("کارگاه پویا")) throw new Error(`title ${shared.title}`);
    ok("share button opens the share sheet with title and URL");
  } catch (e) {
    bad("share via Web Share API", firstLine(e));
  }
  await ctx2.close();
}

// ---- Desktop: lightbox + filter URL sync + deep links + keyboard ----
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 850 } });

  try {
    await page.goto(workUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(800); // allow hydration to attach the lightbox
    await page.click("a.gallery-link");
    await page.waitForSelector(".pswp--open", { timeout: 8000 });
    await page.waitForTimeout(900); // keyboard binds after the opening animation
    const counter = await page.locator(".pswp__counter").first().innerText();
    if (/[0-9]/.test(counter)) throw new Error(`counter has Latin digits: ${counter}`);
    await page.keyboard.press("Escape");
    await page.waitForSelector(".pswp--open", { state: "hidden", timeout: 4000 });
    ok("photoswipe lightbox opens (Persian counter) and closes");
  } catch (e) {
    bad("lightbox", firstLine(e));
  }

  try {
    await page.goto(`${base}/works`, { waitUntil: "networkidle" });
    const chip = page.locator('button[aria-pressed]:has-text("کافی‌بار")').first();
    const chipCount = Number(faToEn((await chip.innerText()).replace(/[^۰-۹0-9]/g, "")));
    await chip.click();
    await page.waitForTimeout(400);
    const url = page.url();
    if (!decodeURIComponent(url).includes("cat=کافی-بار-خانگی")) throw new Error(`url=${url}`);
    if ((await chip.getAttribute("aria-pressed")) !== "true") throw new Error("chip not pressed");
    const cards = await page.locator("main a.group h3").count();
    if (!chipCount || cards !== chipCount) throw new Error(`chip says ${chipCount}, grid has ${cards}`);
    ok(`filter chip updates URL and grid (${cards} works)`);

    // Direct deep link with the category filter (wait out hydration)
    await page.goto(`${base}/works?cat=${encodeURIComponent("کمد-دیواری")}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector('button[aria-pressed="true"]:has-text("کمد دیواری")', {
      timeout: 8000,
    });
    // ?category= is accepted too (older shared links)
    await page.goto(`${base}/works?category=${encodeURIComponent("کمد-دیواری")}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector('button[aria-pressed="true"]:has-text("کمد دیواری")', {
      timeout: 8000,
    });
    ok("filter deep link (?cat= and ?category=) selects chip");
  } catch (e) {
    bad("works filter", firstLine(e));
  }

  // Footer links from home: first click on a category or page link scrolls smoothly to top and blurs footer focus
  try {
    for (const [label, sel, expectPath] of [
      ["category", 'footer nav[aria-labelledby="footer-cats"] a >> nth=0', "/works"],
      ["about", 'footer nav[aria-label="صفحه‌های سایت"] a:has-text("درباره‌ی من")', "/about"],
      ["contact", 'footer nav[aria-label="صفحه‌های سایت"] a:has-text("تماس")', "/contact"],
    ]) {
      await page.goto(base, { waitUntil: "networkidle" });
      await page.waitForSelector('footer nav[aria-labelledby="footer-cats"] a svg', { timeout: 6000 });
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(150);
      await page.evaluate(() => {
        window.__scrollSteps = 0;
        window.addEventListener("scroll", () => { window.__scrollSteps++; }, { passive: true });
      });
      await page.locator(sel).first().click();
      await page.waitForFunction((p) => location.pathname === p, expectPath, { timeout: 8000 });
      await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 4000 });
      const res = await page.evaluate(() => ({
        y: window.scrollY,
        steps: window.__scrollSteps,
        inFooter: Boolean(document.activeElement?.closest("footer")),
      }));
      if (res.y !== 0) throw new Error(`${label}: scrollY=${res.y}`);
      if (res.steps < 2) throw new Error(`${label}: expected smooth scroll, got ${res.steps} step(s)`);
      if (res.inFooter) throw new Error(`${label}: focus stayed trapped in footer`);
    }
    ok("footer links from home smoothly scroll to top on first click");
  } catch (e) {
    bad("footer scroll from home", firstLine(e));
  }

  // Keyboard: the skip link comes first, then focus moves on
  try {
    await page.goto(base, { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const first = await page.evaluate(() => document.activeElement?.hasAttribute("data-skip-link"));
    if (!first) throw new Error("first Tab does not reach the skip link");
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    if (!focused || focused === "BODY") throw new Error("focus not moving");
    ok("keyboard focus traversal works (skip link first)");
  } catch (e) {
    bad("keyboard focus", firstLine(e));
  }

  await page.close();
}

await browser.close();
console.log(out.join("\n"));
if (out.some((l) => l.startsWith("FAIL"))) process.exitCode = 1;
