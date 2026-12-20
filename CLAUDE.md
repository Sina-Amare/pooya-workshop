# Project rules for agents: «کارگاه پویا»

A Persian (RTL) portfolio site for Pooya, a cabinet maker in Tehran. Read `docs/HANDOFF.md` first, then `DESIGN.md`.

## Persian text: mandatory rules (the owner has rejected unnatural Persian many times)

**The authority is `docs/voice.md`** (the owner's Persian voice guide from the golden-workflow kit, plus this project's own section at the end). Read it fully before writing or changing any Persian line, and follow its six steps for every line. The short rules below summarise it for this project.

Every Persian sentence on the site or in the admin must be **plain, natural, everyday Persian**, the way an ordinary Tehrani writes an Instagram caption or the way real Iranian cabinet makers describe their own work. **Clarity beats flair. When in doubt, write it plainer and shorter.**

1. **Read-aloud test.** Read each sentence aloud as a native Tehrani would. If a normal person would not say it exactly like that, or it could be a literal translation of an English sentence, rewrite it.
2. **No metaphors, poetic images, personification, clever twists or translated idioms** ("from the first X to the last Y", "brings warmth", "tells a story", "the heart of the kitchen", "falls into someone else's hands").
3. **Every sentence carries concrete information:** what it is, the material, colour, finish, hardware, where it is, or what it is for. Delete sentences that carry none.
4. **Short sentences.** Standard written Persian that is not bureaucratic: never «می‌باشد», «جهت», «گردید», «نمایید», «توسط», or «آیا» at the start of a question.
5. **Voice.** On the public site Pooya speaks in the first person singular («ساختم», «کارگاهم»), never «ما», «تیم» or «مجموعه». The admin speaks to Pooya's wife in a simple, polite tone.
6. **Never invent facts:** no prices, guarantees, free visits, delivery times, numbers or materials that the content doesn't already state.
7. **Orthography.** نیم‌فاصله (U+200C) in می‌، ‌ها، compounds (ام‌دی‌اف، کافی‌بار، نمونه‌کار); Persian ی and ک; Persian digits in visible text; «» quotes; «،» «؛» «؟».
8. **Process.** Whoever writes Persian must not be the only one who checks it. After writing, a SEPARATE reviewer (a second agent, or a fresh pass) re-reads every changed string adversarially against rules 1–7 and rewrites anything doubtful into plainer Persian. Never ship Persian copy that has had only one pass.

Rejected examples, never write like this:
- «کابینت و کمد را به اندازه همان دیوار می‌سازم» (meaningless)
- «از اولین متر تا آخرین پیچ، کار دست کس دیگری نمی‌افتد» (a forced idiom)
- «کار یک نجار در تهران» (an awkward tagline)

Good, plain examples:
- «سلام، پویا هستم. کابینت آشپزخانه و کمد دیواری می‌سازم.»
- «از اندازه‌گیری تا ساخت و نصب، همه مراحل کار را خودم انجام می‌دهم.»
- «کابینت با درهای ام‌دی‌اف مات کرم و صفحه چوبی. کنار پنجره یک نیمکت کشودار هم ساختم.»

Trade vocabulary and spelling: `docs/persian-style-guide.md`. Where its voice advice conflicts with the plainness rules above, these rules win.

## Working with the owner
- **Short iterations.** Each piece of feedback: fix it, deploy it (push to `main`), and show a phone screenshot, within about 15 minutes. Don't batch work into multi-hour runs.
- **Fast never means lower quality.** Every iteration still runs `pnpm typecheck`, the checks for what it touched, and a real screenshot check before deploying.
- The owner dislikes boxy outlines and decorative frames (rectangles around sections, hover frames) and anything that flickers. Prefer big photos, clear type and plenty of space.
- Whenever a local or remote preview server is running, always end every message with the current clickable server links (both this computer and the phone LAN address, checked live).

## Product rules
- It's a portfolio, not a shop: no ordering, prices, FAQ, promises, testimonials or sticky contact bar. Contact details only in the footer and on /contact.
- Photos: never taller than the viewport; no blur placeholder; correct `sizes`; any uploaded shape must look good (see DESIGN.md §6).
- Keep the test hooks listed in `docs/HANDOFF.md` §7. Before pushing, `pnpm typecheck`, `pnpm build`, `scripts/probe-interactions.mjs` and `scripts/e2e-admin.mjs` must all pass.
- After the first admin save, live content comes from Vercel Blob, not `src/lib/seed.ts` (see HANDOFF §6).
- Reply to the owner in English.
