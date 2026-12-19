// Admin flow end-to-end test: exercises the real owner journey against a dev server.
// Usage: node scripts/e2e-admin.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const base = process.argv[2] || "http://localhost:3000";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const demoImage = (name) => path.join(root, "public", "demo", name);

const results = [];
let page;

async function step(name, fn) {
  try {
    await fn();
    results.push(`PASS ${name}`);
    console.log(`PASS ${name}`);
  } catch (error) {
    results.push(`FAIL ${name}: ${error.message.split("\n")[0]}`);
    console.log(`FAIL ${name}: ${error.message.split("\n")[0]}`);
    if (page) {
      await page
        .screenshot({ path: `e2e-fail-${name.replace(/\W+/g, "-")}.png`, fullPage: true })
        .catch(() => {});
    }
    throw error;
  }
}

// PW_CHROMIUM: optional path to a Chromium binary (e.g. a pre-installed one).
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const context = await browser.newContext({ viewport: { width: 1280, height: 850 } });
page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));

const TEST_CAT = "دسته آزمایشی";
const TEST_PROJECT = "کار آزمایشی کمد";
const RENAMED_PROJECT = "کار آزمایشی ویرایش‌شده";

const saveButton = () => page.getByRole("button", { name: "ذخیره", exact: true });
// Photo rows in the work form: one <li> per photo, in order.
const photoRows = () => page.locator("#field-images ol > li");
const firstPhotoSrc = () => photoRows().first().locator("img").getAttribute("src");

// Saved content as the dev server stores it (local mode writes .data/content.json).
const contentFile = path.join(root, ".data", "content.json");
async function savedSettings() {
  if (!existsSync(contentFile)) throw new Error(`no saved content at ${contentFile}`);
  return JSON.parse(await readFile(contentFile, "utf8")).settings;
}
function expectEqual(actual, expected, what) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}
// Click «ذخیره» on the settings screen and wait until the server answered OK.
async function saveSettings() {
  const answered = page.waitForResponse(
    (r) => r.url().includes("/api/admin/settings") && r.request().method() === "PATCH",
    { timeout: 15000 },
  );
  await saveButton().click();
  const response = await answered;
  if (!response.ok()) throw new Error(`settings save failed: ${response.status()}`);
  await page.waitForSelector("text=ذخیره شد و روی سایت رفت", { timeout: 15000 });
}

try {
  await step("login page renders", async () => {
    // networkidle here: the submit handler needs hydration before we click
    await page.goto(`${base}/admin/login`, { waitUntil: "networkidle" });
    await page.waitForSelector("input[type=password]", { timeout: 10000 });
    await page.waitForTimeout(600);
  });

  await step("wrong password shows a message", async () => {
    await page.fill("input[type=password]", "not-the-password");
    await page.click("button[type=submit]");
    await page.waitForSelector("text=رمز اشتباه است", { timeout: 10000 });
    if (!page.url().includes("/admin/login")) throw new Error("left the login page");
  });

  await step("login with password", async () => {
    await page.fill("input[type=password]", process.env.ADMIN_PASSWORD || "admin");
    await page.click("button[type=submit]");
    await page.waitForURL("**/admin/projects", { timeout: 15000 });
  });

  await step("create category with cover image", async () => {
    await page.goto(`${base}/admin/categories`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "دسته جدید" }).click();
    await page.getByLabel(/^اسم دسته/).fill(TEST_CAT);
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "افزودن عکس دسته" }).click();
    await (await chooser).setFiles(demoImage("entry-storage.webp"));
    // the photo has arrived when «عوض کردن عکس» shows up next to its thumbnail
    await page.waitForSelector("text=عوض کردن عکس", { timeout: 30000 });
    await saveButton().click();
    await page.waitForSelector("text=ذخیره شد و روی سایت رفت", { timeout: 15000 });
    await page.waitForSelector(`li h2:has-text("${TEST_CAT}")`, { timeout: 15000 });
  });

  await step("create project with two images", async () => {
    // networkidle + settle: typing before hydration would be wiped by React
    await page.goto(`${base}/admin/projects/new`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    // saving with nothing filled in must explain what is missing, not leave the page
    await saveButton().click();
    await page.waitForSelector("text=دست‌کم یک عکس از کار بگذارید", { timeout: 5000 });
    await page.waitForSelector("text=اسم کار را بنویسید", { timeout: 5000 });
    if (!page.url().endsWith("/admin/projects/new")) throw new Error("empty form was saved");
    // category chip selector
    await page.click(`form button:has-text("${TEST_CAT}")`);
    await page.waitForSelector(
      `form button[aria-pressed="true"]:has-text("${TEST_CAT}")`,
      { timeout: 5000 },
    );
    // optional fields live behind the collapsible details
    await page.click("text=توضیح، متریال، محل و سال");
    await page.getByLabel(/^محل اجرا/).fill("قم");
    await page.getByRole("textbox", { name: /^سال/ }).fill("1404");
    await page.getByLabel(/^متریال/).fill("ام‌دی‌اف، بلوط");
    await page.getByLabel(/^یک خط توضیح/).fill("خلاصه آزمایشی کار");
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: /^افزودن عکس/ }).click();
    await (await chooser).setFiles([
      demoImage("wardrobe-smoked-oak.webp"),
      demoImage("home-office-oak.webp"),
    ]);
    await page.waitForSelector("text=عکس اصلی", { timeout: 45000 });
    await page.waitForSelector("text=در حال فرستادن عکس", { state: "hidden", timeout: 45000 });
    const count = await photoRows().count();
    if (count !== 2) throw new Error(`expected 2 photos in the form, got ${count}`);
    await page.getByLabel(/^اسم کار/).fill(TEST_PROJECT);
    // «در صفحه اول هم باشد» toggle — assert it actually switched on
    await page.click('button[role="switch"]');
    await page.waitForSelector('button[role="switch"][aria-checked="true"]', {
      timeout: 5000,
    });
    await saveButton().click();
    await page.waitForURL("**/admin/projects", { timeout: 20000, waitUntil: "commit" });
    await page.waitForSelector(`text=${TEST_PROJECT}`, { timeout: 15000 });
  });

  await step("project appears on public works page", async () => {
    await page.goto(`${base}/works`, { waitUntil: "networkidle" });
    await page.waitForSelector(`text=${TEST_PROJECT}`, { timeout: 15000 });
  });

  await step("public project detail page renders gallery", async () => {
    await page.click(`text=${TEST_PROJECT}`);
    await page.waitForSelector("text=شرح کار", { timeout: 15000 }).catch(() => {});
    const imgs = await page.locator("main img").count();
    if (imgs < 2) throw new Error(`expected >=2 images, got ${imgs}`);
  });

  await step("category filter shows the project", async () => {
    await page.goto(`${base}/works`, { waitUntil: "networkidle" });
    await page.click(`button:has-text("${TEST_CAT}")`);
    await page.waitForSelector(`text=${TEST_PROJECT}`, { timeout: 10000 });
  });

  let newMainSrc = "";
  await step("edit project: choose main photo and rename", async () => {
    await page.goto(`${base}/admin/projects`, { waitUntil: "networkidle" });
    await page.click(`[aria-label="ویرایش ${TEST_PROJECT}"]`);
    await page.waitForSelector("#field-images ol > li", { timeout: 15000 });
    await page.waitForTimeout(600);
    newMainSrc = await photoRows().nth(1).locator("img").getAttribute("src");
    await page.getByRole("button", { name: "عکس ۲ را اصلی کن" }).click();
    if ((await firstPhotoSrc()) !== newMainSrc) throw new Error("photo 2 did not become the main photo");
    await page.getByLabel(/^اسم کار/).fill(RENAMED_PROJECT);
    await saveButton().click();
    await page.waitForURL("**/admin/projects", { timeout: 20000, waitUntil: "commit" });
    await page.waitForSelector(`text=${RENAMED_PROJECT}`, { timeout: 15000 });
  });

  await step("main photo choice was saved", async () => {
    await page.click(`[aria-label="ویرایش ${RENAMED_PROJECT}"]`);
    await page.waitForSelector("#field-images ol > li", { timeout: 15000 });
    if ((await firstPhotoSrc()) !== newMainSrc) throw new Error("main photo was not saved");
  });

  let originalPhone = "";
  let originalInstagram = "";
  let originalExperience = "";
  await step("settings: edit phone, Instagram and experience", async () => {
    await page.goto(`${base}/admin/settings`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const phone = page.getByLabel(/^شماره تلفن/);
    const instagram = page.getByLabel(/^آیدی اینستاگرام/);
    originalPhone = await phone.inputValue();
    originalInstagram = await instagram.inputValue();
    originalExperience = await page.getByLabel(/^سال‌های سابقه/).inputValue();
    // typed with Persian digits and spaces, saved as 09121112233
    await phone.fill("۰۹۱۲ ۱۱۱ ۲۲۳۳");
    await page.waitForSelector("text=۰۹۱۲ ۱۱۱ ۲۲۳۳", { timeout: 5000 });
    // a full profile link becomes the bare handle; the preview shows the link
    await instagram.fill("https://www.instagram.com/e2e.test/");
    await page.waitForSelector('a[href="https://instagram.com/e2e.test"]', { timeout: 5000 });
    await page.getByLabel(/^سال‌های سابقه/).fill("18");
    await saveSettings();
    const saved = await savedSettings();
    expectEqual(saved.phone, "09121112233", "saved phone");
    expectEqual(saved.instagram, "e2e.test", "saved instagram");
    expectEqual(saved.experienceYears, "18", "saved experience");
    // and the form shows the saved values after a reload
    await page.reload({ waitUntil: "networkidle" });
    expectEqual(await page.getByLabel(/^شماره تلفن/).inputValue(), "09121112233", "phone after reload");
  });

  await step("settings: wrong contact link is explained, not saved", async () => {
    await page.getByRole("button", { name: "افزودن راه ارتباطی" }).click();
    await page.getByRole("button", { name: "ایمیل", exact: true }).click();
    await page.getByLabel(/^نشانی ایمیل/).fill("not-an-email");
    await saveButton().click();
    await page.waitForSelector("text=ایمیل درست نیست", { timeout: 5000 });
    await page.getByRole("button", { name: "حذف ایمیل" }).click();
  });

  await step("settings: add an extra contact link", async () => {
    await page.getByRole("button", { name: "افزودن راه ارتباطی" }).click();
    await page.getByRole("button", { name: "تلگرام", exact: true }).click();
    await page.getByLabel(/^آیدی تلگرام/).fill("@e2e_test");
    await page.waitForSelector('a[href="https://t.me/e2e_test"]', { timeout: 5000 });
    await saveSettings();
    const saved = await savedSettings();
    const links = (saved.contactLinks ?? []).map(({ kind, value }) => ({ kind, value }));
    expectEqual(links, [{ kind: "telegram", value: "e2e_test" }], "saved contact links");
  });

  await step("settings: delete the contact link and restore phone/Instagram/experience", async () => {
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "حذف تلگرام" }).click();
    await page.getByLabel(/^شماره تلفن/).fill(originalPhone);
    await page.getByLabel(/^آیدی اینستاگرام/).fill(originalInstagram);
    await page.getByLabel(/^سال‌های سابقه/).fill(originalExperience);
    await saveSettings();
    const saved = await savedSettings();
    expectEqual(saved.contactLinks ?? [], [], "contact links after delete");
    expectEqual(saved.instagram, originalInstagram, "instagram restored");
    expectEqual(saved.experienceYears, originalExperience, "experience restored");
  });

  await step("delete test project", async () => {
    await page.goto(`${base}/admin/projects`, { waitUntil: "networkidle" });
    await page.click(`[aria-label="ویرایش ${RENAMED_PROJECT}"]`);
    await page.getByRole("button", { name: "حذف این کار" }).click();
    await page.getByRole("button", { name: "بله، حذف شود" }).click();
    await page.waitForURL("**/admin/projects", { timeout: 20000, waitUntil: "commit" });
    await page.waitForSelector(`a[aria-label="ویرایش ${RENAMED_PROJECT}"]`, {
      state: "detached",
      timeout: 15000,
    });
  });

  await step("delete test category", async () => {
    await page.goto(`${base}/admin/categories`, { waitUntil: "networkidle" });
    await page.click(`[aria-label="ویرایش ${TEST_CAT}"]`);
    await page.getByRole("button", { name: "حذف این دسته" }).click();
    await page.getByRole("button", { name: "بله، حذف شود" }).click();
    await page.waitForSelector(`li h2:has-text("${TEST_CAT}")`, { state: "detached", timeout: 15000 });
  });

  await step("logout", async () => {
    await page.click("text=خروج");
    await page.waitForURL("**/admin/login", { timeout: 15000 });
  });

  console.log("\nALL STEPS PASSED");
} catch {
  console.log("\nE2E STOPPED AT FIRST FAILURE");
} finally {
  await browser.close();
  console.log("\n=== summary ===");
  for (const r of results) console.log(r);
}
