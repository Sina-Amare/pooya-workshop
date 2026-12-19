# Handoff: «کارگاه پویا» portfolio site

Status as of 1405/09/28 (2026-12-19). Read this first if you are picking the project up, then `/CLAUDE.md` (project rules for agents) and **`docs/voice.md` before writing any Persian**.

## 1. What this is

**«کارگاه پویا»** is a Persian (RTL) **portfolio** site for Pooya, a one-man cabinet maker in Tehran: kitchens, wall wardrobes, coffee bars and nightstands. He shares it from Instagram, so most visitors arrive on a phone.

It is a portfolio, **not a shop**: there is no ordering, no prices, no FAQ, no promises and no sticky "call now" bar. The owner asked for exactly that. Contact details appear only in the footer and on /contact.

Pooya's wife maintains the content through a simple Persian admin panel at `/admin`, usually from her phone.

- **Live:** https://kargah-pooya.vercel.app (also https://pooya-choob.vercel.app, the original address; both serve the same production deployment). Vercel, region fra1.
- **Name:** the business is «کارگاه پویا» (renamed from «پویا چوب» at the owner's request). The name comes from `settings.businessName`.
- **Repo:** `Sina-Amare/pooya-workshop`. `main` is the production branch, and every push to `main` deploys.
- **Stack:** Next.js 16.2 (App Router) · React 19 · Tailwind CSS 4 · TypeScript · pnpm 9 · Node 22
- **Storage:** Vercel Blob (store "pooya-choob-content")
- **Lightbox:** PhotoSwipe 5
- **Images:** sharp, for server-side optimisation on upload

## 2. Current state

Finished and live as of 2026-12-19, about 23:40 Tehran time.

- **Live:** https://pooya-choob.vercel.app and https://kargah-pooya.vercel.app (same Vercel project «pooya-choob»). Production deploys from `main`; every push to `main` goes live in about a minute.
- **Code:** `main` and `claude/ecstatic-cray-lfjokd` both point at the commit that added this report. Nothing is left on a side branch.
- **Design:** v3 «dark atelier» with catalogue display (see §4), plus two quick owner iterations on 2026-12-19:
  - Headings use a bold modern sans: the `Display Sans` font-face in `globals.css`, which is Vazirmatn with `size-adjust: 86%`, weight 750. Markazi Text is no longer used for headings.
  - Home order: cover (Pooya introduced first) → filmstrip of every work → «دسته‌بندی کارها» as four photo tiles (`home/Contents.tsx`) → «چند نمونه از کارهایم» as an open brochure (`home/Brochure.tsx`) → «دیدن همه‌ی … کار» → about strip.
  - The brochure has photos on one page and number, title, summary and specs on the other, a fold between, and turns with «قبلی / بعدی» or a swipe.
  - The owner dislikes boxy outlines, hover frames and flicker (see `CLAUDE.md`, "Working with the owner").
- **Search:** the «جستجو» button in the header (or the `/` key) and `?q=` on /works. Persian-aware matching in `src/lib/search.ts`.
- **Admin:** /admin, three sections: کارها، دسته‌ها، تماس و معرفی. Phone, WhatsApp, Instagram, address, hours, about texts, portrait and extra contact links are all editable there. Each photo has an optional «تنظیم کادر» focal point.
- **Persian:** all public copy was rewritten under `docs/voice.md` and re-read by a second, separate reviewer.
- **Checks on the final commit, all passing:** `pnpm typecheck`; `pnpm build`; `scripts/probe-interactions.mjs` 8/8; `scripts/e2e-admin.mjs` 17/17; a layout sweep of 11 pages × 5 widths (360, 390, 768, 1024, 1440) with no overflow, no image taller than the viewport, no layout shift, no Latin digits, no missing alt text and no console errors (the 404 page's own 404 is expected).

## 3. Map of the code

| Path | What it is |
|---|---|
| `src/app/(site)/` | Public pages, all static (○/●) with ISR after admin saves |
| `src/app/(site)/page.tsx` | Home, the "catalogue": a cover introducing Pooya (portrait, name, intro), a drifting filmstrip of numbered works, a «فهرست» table of contents of the categories, selected works, material swatches that link to search, and a short about |
| `src/app/(site)/works/page.tsx` + `src/components/site/WorksExplorer.tsx` | All works: category filter (`?cat=`; `?category=` also accepted), search (`?q=`), and two views: «عکس‌ها» (masonry plates, default) and «فهرست» (list, `?view=list`) |
| `src/app/(site)/works/[slug]/page.tsx` + `ProjectGallery.tsx` | One work: catalogue number «شماره ۱۷ از ۲۳», photos (swipe on mobile, PhotoSwipe lightbox), «شرح کار», specs, share, previous/next, related works |
| `src/app/(site)/about`, `contact`, `not-found.tsx` | About (portrait and texts), contact facts, 404 |
| `src/components/site/Header.tsx` | Desktop nav, the mobile full-screen menu and the search overlay (instant results) |
| `src/components/site/Footer.tsx` | Wordmark, contact facts, extra contact links, categories |
| `src/components/site/SmartImage.tsx` | next/image wrapper: flat tile placeholder (never blur), applies the photo's focal point as object-position |
| `src/lib/content.ts` | `getContent()`: reads stored content or falls back to the seed, then normalises it |
| `src/lib/seed.ts` + `seed-images.json` | Built-in content: 23 works, 4 categories, settings, portrait |
| `src/lib/storage.ts` | Storage modes: `blob` (production), `local` (`.data/` in dev), `readonly` |
| `src/lib/catalogue.ts` | Stable catalogue numbers (the position in `content.projects`, 1-based, shown as ۰۱–۲۳) |
| `src/lib/search.ts` | Persian-normalised search: ي/ك, ZWNJ and spaces, digits; ranked over title > category > materials > text |
| `src/lib/image-focus.ts` | Focal-point helpers. `ImageRef.focus = {x,y}` in % |
| `src/lib/contact-links.ts` | Extra contact links (Telegram, Eitaa, Bale, Rubika, email, website, map and so on): normalising and safe hrefs |
| `src/app/admin/`, `src/components/admin/` | Admin: «کارها», «دسته‌ها», «تماس و معرفی»; bottom tab bar on phones; FocusPicker «تنظیم کادر» with live crop previews |
| `src/app/api/admin/*` | Admin API (login, logout, projects, categories, settings, upload). Every save calls `revalidatePath("/", "layout")` |
| `src/lib/auth.ts` | `ADMIN_PASSWORD` env; HMAC session cookie; the dev default password is `admin` |
| `scripts/` | `probe-interactions.mjs` (site interaction tests), `e2e-admin.mjs` (17-step admin test), `make-og.mjs` (link-preview image), `shoot.mjs`, and the legacy Cloudflare scripts |
| `DESIGN.md` | The v3 design system ("dark cinematic atelier"): tokens, type, plates, photo rules, test hooks |
| `CLAUDE.md` | Project rules for agents (loaded automatically by Claude Code): Persian rules, product rules, tests |
| `docs/voice.md` | **The Persian voice authority**: the owner's guide from his `Sina-Amare/golden-workflow` kit (`persian-voice.md`) plus this project's section (the owner's rejections, glossary, ezafe «ـه‌ی»). Read it fully before writing Persian. |
| `docs/persian-style-guide.md` | Trade vocabulary and spelling research (secondary to `docs/voice.md`) |

## 4. Design in one paragraph

A gallery at night: warm charcoal `#141210` ground, warm off-white text `#EEE7DB`, greys `#B3ACA1` and `#958E84`, and one pale brass accent `#CBB287` kept for small details only (catalogue numbers, counts, active rules, the focus ring). Display type is **Markazi Text**; UI and body text is **Vazirmatn**. Both are self-hosted in `public/fonts`. Never letter-space Persian.

Works are shown as **catalogue plates**: a photo, then a brass number, the title in Markazi, and category · materials. The admin stays **light** (its own alias tokens in `globals.css`) for easy editing.

Full details are in `DESIGN.md`.

## 5. Photo rules (the owner cares a lot)

- No image is ever taller than the viewport. In grids the shown ratio is clamped between 4:3 and 3:5 and cropped around the focal point; on the work page photos are shown uncropped.
- No blur placeholder: a flat tile colour shows until the image arrives. `sizes` must match the rendered width so phones download small files.
- `next.config.ts` allows qualities 60, 75 and 85 only, and webp only.
- Any photo shape the admin uploads must still look good. This was tested with a 3:1 panorama, a 1:3 tall photo and a 600px square.

## 6. Deploy and environment

- **Vercel:** team `team_RBgQX2ItWkiFDgtCS27yLmNo`, project `prj_mqLxlWDurimUFISYkVSvV1oWPu7G` ("pooya-choob"), framework nextjs, Node 22.x, function region fra1 (Frankfurt, close to Iran). The production branch is `main`.
- **Environment variables, set in Vercel and never in the repo:**
  - `BLOB_READ_WRITE_TOKEN`, from the connected Blob store
  - `ADMIN_PASSWORD`, production. The owner has it. To change it, edit it in Vercel and redeploy.
  - Optional: `NEXT_PUBLIC_SITE_URL`. `src/lib/site-url.ts` falls back to the Vercel production URL.
- **Preview deployments** are behind Vercel SSO (`ssoProtection: all_except_custom_domains`); production is public.
- **Legacy:** an older Cloudflare Workers demo setup still exists (`wrangler.jsonc`, `open-next.config.ts`, `scripts/deploy-cf.mjs`, `scripts/patch-worker.mjs`, `@opennextjs/cloudflare`). It is unused. Remove it if nobody needs it.

### ⚠️ Content source gotcha
The live site shows `src/lib/seed.ts` **only until the first admin save**. The first save writes `data/content.json` to Vercel Blob, and from then on the site reads Blob, so changes to `seed.ts` no longer appear on the live site. After launch, edit content through the admin. If you must push new built-in copy, do it through the admin or the API, not the seed.

## 7. How to work on it

```bash
pnpm install
pnpm dev                     # http://localhost:3000, admin password "admin", content in .data/
pnpm typecheck
pnpm build                   # all public routes must stay static (○/●)
pnpm start -p 3300
PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/probe-interactions.mjs http://localhost:3300
PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/e2e-admin.mjs http://localhost:3000   # against `pnpm dev`; it edits .data, so delete .data afterwards
```

**Test hooks to keep** (the probes depend on them):
- `button[aria-label="باز کردن منو"]` and `nav[aria-label="منوی موبایل"]`; `main` gets `inert` while the menu or the search is open
- the skip link `[data-skip-link]` as the first focusable element
- `a.gallery-link` with `data-pswp-width` and `data-pswp-height`, and the Persian `.pswp__counter`
- filter chips `button[aria-pressed]` with Persian counts; with an empty search, the number of `main a.group h3` cards equals the chip count
- the share status `[role="status"]` containing «کپی»

**Persian rules:**
- natural first-person craftsman voice on the site; simple, warm wording in the admin (which addresses Pooya's wife, not Pooya)
- Persian digits, ZWNJ (U+200C), Persian ی and ک, «» quotes
- no invented facts, prices, guarantees or free-visit promises

The authority is `docs/voice.md`. Every new Persian line gets a second, independent reader before shipping (CLAUDE.md, rule 8).

## 8. Open items and owner to-dos

Owner to-dos (in the admin, «تماس و معرفی»):
1. **Phone and WhatsApp** are placeholders (`09123456789`). Put the real number in.
2. **Instagram** `pooyachoob` is a guess. Put the real handle in.
3. **«۱۵ سال سابقه»** and «تهران و حومه» come from the original content and were never confirmed. Check them.
4. Read the work descriptions once. They were rewritten plainly but only from the photos and old text; Pooya should fix any detail that is wrong (wood type, colour, hardware).

Known gaps and notes for the next agent:
- **Content source:** the first live admin save was made on 2026-12-19, so **Vercel Blob is now the live content source**. Edits to `src/lib/seed.ts` no longer show on the live site (see §6). Text changes go through the admin, or a migration that writes Blob.
- **Admin Persian** was simplified and proofread, but it did not get the full second `docs/voice.md` pass that the public site got. Worth one adversarial read.
- **Open copy questions** from the reviewers: «ردیف وسط» in the grey kitchen text may be unclear; the title «کمد باز با چیدمان داخلی» could become «کمد نیمه‌باز با رگال و کشو»; «همه را ببینید» on /works ends in «ـید», which voice.md avoids for buttons.
- **Removed photo:** the white kitchen with oak frame carried another company's watermark (axcabinet.net) and was taken off the site. Put it back only with Pooya's own photo.
- **Home image focus:** the focal-point picker works for work photos; the home/settings images ignore it and use centre crop.
- **Legacy Cloudflare files** (`wrangler`/`open-next` config, if still present) are unused; Vercel is the only host. Don't reintroduce Cloudflare.
- **Admin password** is the `ADMIN_PASSWORD` env var on Vercel. It is never in the repo; the owner has it.
- **Independent reviews:** a planned trio of fresh-eyes reviews (phone visitor, admin on phone, design and accessibility) was cut for time. The automated checks above passed, but a real person on a real phone should still click through once.

## 9. History (short)

- **v1:** cream, espresso and copper template. The owner rejected it as "AI-stereotyped".
- **v2:** flat white with a blue "plaque". Rejected as "amateur, dry and weak".
- **v3** (now): the dark cinematic atelier, chosen from two competing mock-ups. Since then:
  - a catalogue display (numbers, plates, list view)
  - search
  - a home cover that introduces Pooya
  - a Persian voice rewrite
  - an admin focal-point tool
  - an any-shape photo fix
