# Design system: v7 "Dark Atelier Monograph"

Luxury bespoke cabinetry showcase inspired by dark showroom monographs
(Boffi, Minotti, Molteni&C) paired with an open coated-paper catalogue spread.
Warm velvet obsidian canvas (`#141210`) makes glowing walnut, honey oak,
lacquered cream, smoked glass, and Pooya's workshop portrait shine with ZERO
milky sheen veil, ZERO boxy rounded pills, and minimal text.

## 1. Colour

- **Public site (dark gallery):**
  - `ground` `#141210` · `ground-deep` / `footer` `#0F0D0B` · `raised` `#1C1916` · `tile` `#1E1B17`
  - `fg` `#F2ECE3` (15.7:1) · `fg-2` `#B5ACA0` (8.1:1) · `fg-3` `#8F867B` (5.1:1)
  - `brass` `#C8A87B` (7.9:1) — restrained champagne-oak accent for folio numerals, active underlines, focus ring, and the primary hero CTA.
  - `hair` `rgb(242 236 227 / 0.1)` · `hair-strong` `rgb(242 236 227 / 0.22)`
- **Admin panel (`.admin-root`, daylight studio):**
  - `paper` `#F7F5F1` · `surface` `#FFFFFF` · `cream` `#EFECE6` · `line` `#E6E1D9`
  - `espresso` `#171513` · `copper` `#8C6849` · `muted` `#666058`

## 2. Type

Self-hosted variable fonts in `public/fonts/`:
- **Estedad Variable (300–800):** headings, wordmark, hero, nav, folio numbers, buttons, admin headings.
- **Vazirmatn Variable (100–900):** body prose, specs, captions, form inputs.
`letter-spacing` is always `0`. Persian digits everywhere via `faNum`.

## 3. Photo & Brochure Craft

- **Vivid plates (`.plate-photo`):** `3px` micro-chamfered gallery edge, ZERO border, ZERO static white veil. A delicate specular catch-light sweeps diagonally ONLY on hover or page turn.
- **Open Monograph Brochure (`CatalogueDeck.tsx`):** two dark satin leaves (`#1C1916`) with stacked sheets peeking softly at the edges, realistic center binding crease shadow, pointer-tracked subtle sheen on hover, crisp `قبلی / ۰۱ از ۰۶ / بعدی` integrated inside the left page, phone swipe, and thumbnail strip.
- **Opening Hero (`Cover.tsx`):** Pooya's full-height workshop portrait blends softly into the `#141210` ground beside concise `Estedad` headline, 1-line intro, primary CTA, search link, and bottom category quick-index.
- **Test hooks:** all `probe-interactions.mjs` and `e2e-admin.mjs` selectors preserved.
