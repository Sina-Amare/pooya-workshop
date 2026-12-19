# Design system: v3 "Dark cinematic atelier"

A gallery at night. A warm charcoal ground, the wood in the photos glowing on it,
large Markazi Text display type in warm off-white, quiet Vazirmatn UI in grey, and
one pale-brass accent kept for tiny details. The site is a **portfolio**: photos
first, plain contact facts, no sales funnel (no prices, ordering, FAQ, promises,
testimonials or sticky contact bar).

Everything below lives in code: tokens and utilities in `src/app/globals.css`
(Tailwind 4 `@theme`), components in `src/components/site`, helpers in `src/lib`.

## 1. Colour

Public site (dark). Contrast is against `ground`.

| Token | Hex | Use |
|---|---|---|
| `ground` | `#141210` | Page background (the `.site` wrapper adds a top spotlight in `glow` `#1D1915`) |
| `ground-deep` | `#0F0D0B` | Footer, mobile menu, lightbox |
| `raised` | `#1B1815` | Button hover fill, toast |
| `tile` | `#221E1A` | Flat colour behind every photo while it loads (never a blur) |
| `hair` / `hair-strong` | `#2E2924` / `#4A433B` | 1px rules / link base line and «·» «/» separators |
| `control` | `#6B6359` | Button borders (3.2:1) |
| `fg` | `#EEE7DB` | Primary text and display type (15.2:1) |
| `fg-2` | `#B3ACA1` | Body paragraphs, nav, secondary UI (8.3:1) |
| `fg-3` | `#958E84` | Captions, materials, labels (5.8:1) |
| `brass` | `#CBB287` | ONLY catalogue numbers, counts, the active nav/filter rule, focus ring, selection |
| `scrim` | `rgb(15 13 11 / .72)` | Square behind icons on photos |

No pure black or white, no blue, no shadows, no rounded corners on the site.

**The admin stays light** and uses its own names: `paper`, `surface`, `cream`,
`muted`, `line`, `line-strong`, `copper`, `copper-deep`, `espresso`, `espresso-2`,
`bone`, `bone-dim`. Never use them on the site, and never use the site tokens in
the admin. `:root:has(.site)` makes html/body dark only for public pages.

## 2. Type

Self-hosted in `public/fonts`: **Markazi Text** (variable 400–700, Arabic subset)
for display, titles, card titles and leads; **Vazirmatn** (variable) for UI, body,
captions and the whole admin. `letter-spacing` is always 0 (tracking breaks Persian
joins). Persian digits everywhere through `faNum` / `faIndex` (`src/lib/fa.ts`).

| Utility | Face | Size 390 → 1440 | Use |
|---|---|---|---|
| `type-display-xl` | Markazi 500 | 60 → 136 | «نمونه‌کارها» title, footer wordmark |
| `type-hero` | Markazi 500 | ≈44 → 82 | Home H1 (each phrase an `inline-block`) |
| `type-display` | Markazi 500 | 38 → 64 | Section H2, work H1, chapter titles |
| `type-title` | Markazi 500 | 28 → 44 | Category names, feature title, prev/next |
| `type-lead` | Markazi 400 | 22 → 30 | About intro, work summary |
| `type-card` | Markazi 500 | 21 → 26 | Titles under photos |
| `type-body` | Vazirmatn 400 | 16 → 17, lh 2 | Paragraphs, footer facts |
| `type-ui` / `type-small` / `type-caption` / `type-micro` | Vazirmatn 400 | 15 / 14 / 13 / 12 | Nav and buttons / bylines / materials and labels / digits |
| `type-wordmark` | Markazi 600 | 30 → 34 | «کارگاه پویا» in the header and menu |

Small pieces: `idx` (brass «۰۱»), `sep` («·»), `count-sup` (brass count after a
name), `ltr` (phone numbers, handles).

## 3. Layout

- `page-wrap`: max 1440, side margin 20 → 64 (`--spacing-margin`).
- `page-grid`: 6 columns, 12 from `lg` (1024); gutter 12 → 24. RTL: column 1 is on the right.
- Section rhythm `pt-section` / `mt-section` (88 → 176). Breakpoints are Tailwind's (sm 640, md 768, lg 1024, xl 1280).
- Header 60 / 88px, not sticky; on the home page below `lg` it floats over the hero photo.
  Below `lg` a full-screen menu (big Markazi links, category tiles, phone and Instagram).
- Footer (`id="contact"`) is the contact block of every page: wordmark, tagline,
  contact facts (`ContactFacts`, plus the admin's extra links), the category list
  with counts, «© ۱۴۰۵ کارگاه پویا» and «بالای صفحه».

## 4. Links, buttons, motion

- `link`: a quiet 1px base line; a currentColor line grows from the right on hover/focus.
  `u-reveal` does the same for a title inside a card link. `arrow-link` / `<ArrowLink>`:
  text plus a 20px arrow that nudges 4px. `btn`: 48px outline button (ShareButton).
- `hit`: gives a small single-line link a 44×44 tap area without changing layout.
  Every tap target is at least 44px (rows, crumbs, footer links, filter items).
- Motion is short and calm: image hover scale 1.03 over 600ms, underline reveals,
  a 200ms menu fade-and-rise. All of it is off with `prefers-reduced-motion`.
  No scroll-jacking, no fade-in from blur.
- Focus ring: 2px brass (walnut in the admin), never removed. The skip link
  (`data-skip-link`) is the first focusable element.

## 5. Catalogue plates (how works are shown)

Every work has one **catalogue number**: its position in the admin's order of
works (`catalogueNumber`, `src/lib/catalogue.ts`). It is shown the same everywhere:
brass «۰۷» before the Markazi title, then «دسته · متریال» in `fg-3`
(`Plate`, `ProjectCard meta="catalogue"`, `WorkCaption`). The work page says
«شماره ۷ از ۲۳». Note: new works are added at the top of the admin list, so adding
a work renumbers the works after it.

- **Home** (`src/lib/home-selection.ts`): hero = the featured photo closest to 4:5;
  then «کارهایی که می‌سازم» (category index with counts), «چند نمونه کار»
  (feature → pair → diptych → trio → «همه ۲۳ کار»), «درباره من». The modules
  shrink when there are few works.
- **Works**: sticky category filter (`button[aria-pressed]` chips with counts,
  `?cat=` in the URL, `?category=` accepted), one chapter per category, a staggered
  masonry of plates; «عکس‌ها | فهرست» switch (`?view=list`).
- **Work page**: crumbs, title, catalogue line, the photos, summary, «شرح کار»,
  «مشخصات کار», «اشتراک‌گذاری», previous/next (wraps around), related works.

## 6. Photos: any shape must fit

The owner can upload any photo, so every frame is built for any shape:

- Uploads are re-encoded to WebP, long edge at most 2400px (`image-processing.ts`).
- **Nothing is taller than the screen**: every frame is capped at 88svh (the works
  gallery at 80svh and the work-page photos at 75svh below `lg`).
- **Cropped frames** (cards, plates, thumbnails) use the photo's own ratio clamped
  to 4:3 … 3:5 (`plateRatio`), or a fixed 4:5 on phones, and crop with
  `object-fit: cover` around the admin's focus point («تنظیم کادر»; `image.focus`).
  A photo is never shown wider than 1.5× its own pixel width.
- **The work page never crops**: each photo keeps its own ratio, at most
  75svh (phones) / 88svh (desktop) tall, centred on the ground; the lightbox
  (PhotoSwipe, Persian counter) shows it whole.
- **`sizes` matches what is drawn**, so phones download small files:
  - pass the real width per breakpoint to `SmartImage`;
  - for a cropped frame also pass `frame` (its width/height, or `{ base, lg }`):
    `coverSizes` scales `sizes` by photo ratio ÷ frame ratio, because a wide photo
    in a narrow frame is drawn wider than the frame (otherwise a panorama in a
    4:5 card looks blurry);
  - the work gallery computes `sizes` per photo with aspect-ratio media queries,
    so a very tall photo (drawn narrow because of the height cap) gets a small file.
- `priority` only for the first-screen image (home hero, the about/contact portrait,
  the first work photo). Everything else is lazy.
- No blur placeholder and no fade: the `tile` colour, then the photo. Every frame
  has a fixed aspect box, so there is no layout shift.
- `next.config.ts`: WebP only, widths 640/828/1080/1280/1600 (+96–384 for
  thumbnails), qualities 60/75/85.

Tested with a 3000×1000 panorama, a 900×2700 tall image and a 600×600 square on
the home page, both works views and the work page at 360–1440: no overflow, no
frame taller than the screen, no blurry or oversized downloads.

## 7. Test hooks (keep them)

`scripts/probe-interactions.mjs` and `scripts/e2e-admin.mjs` depend on:
`button[aria-label="باز کردن منو"]`, `nav[aria-label="منوی موبایل"]` (and `main[inert]`
while open), `[data-skip-link]` first, `a.gallery-link` with `data-pswp-width/height`,
`.pswp__counter` in Persian, filter chips `button[aria-pressed]` with name and count,
cards `main a.group h3` (count = chip count), `?cat=` / `?category=`, ShareButton's
`[role="status"]` «لینک کپی شد», and no `tel:` / `wa.me` link pinned to the screen.

## 8. Assets

- `public/og.jpg` (1200×630, link preview): regenerate with `node scripts/make-og.mjs`
  (dark ground, a work photo fading in from the left, the Markazi wordmark, tagline
  and categories).
- Theme colour: `#141210` on the site, `#f5f3ef` in the admin.
