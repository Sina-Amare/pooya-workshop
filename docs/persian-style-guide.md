> **Read first: plainness rules override everything below.** The owner rejected several rounds of copy as "like Google Translate, sentences without meaning". The mandatory rules are in `/CLAUDE.md` (section "Persian text"): plain everyday Persian, no metaphors or translated idioms, every sentence carries concrete information, and a second, separate review pass before shipping. Where this guide suggests a "craftsman voice", keep it plain and factual.

# Persian trade language for «پویا چوب»: vocabulary authority

This file decides wording for the whole build (public site + admin). Where it disagrees with `copy-rewrite.md`, this file wins. SPEC.md ADDENDUM A5 (portfolio, not sales) still wins over both.

**How this was researched.** I ran about 40 Persian web searches. Pages themselves could not be opened: divar.ir, balad.ir, virgool.io, mehrnews.com, instagram and the rest are blocked by this session's network. So the evidence is search-result titles and snippets: Iranian cabinet makers' portfolio pages (novincabinco, arshamdecor, salamsakhteman, hoonamcivil), shop and hardware listings (technolife, emalls, torob, basalam), business listings (balad, sanjagh), Instagram mirror pages (imginn) and trade blog posts (virgool, famcocorp, namnak, roozaneh). Divar/Sheypoor ad text and real Instagram captions could not be read directly. Where a rule comes from how the trade talks rather than from a page I saw, it says **[trade usage]**. Where a page I saw supports it, it says **[seen]**.

**What the research showed, in one paragraph.** The Persian web about cabinets is almost all *company* writing: SEO titles («کابینت ممبران سفید صدفی تصویر مدل جدید نمونه کار + مشخصات😍»), «تیم خبره»، «لاکچری»، «شیک»، «مدل جدید ۲۰۲۴»، «طراحی و اجرا توسط…». We must not sound like that. Under the noise, the trade has a very stable, plain core we should copy: **job titles are noun phrases built as [product] + [material/finish] + [colour]** («کابینت ممبران گردویی روشن»، «کمد دیواری ریلی سفید نباتی»), and **finished work comes with a short spec list built as «جنس X: Y»** («جنس بدنه: ام‌دی‌اف سفید / جنس درب: ممبران صدفی / صفحه: کورین / لولا و جک: آرام‌بند / ریل کشو: تاندم») [seen, novincabinco portfolio pages]. Pooya's site should keep that core and add one thing companies never have: a craftsman's first-person sentence about each job.

---

## 0. Orthography and register rules (short)

1. One spelling per term (glossary below). ZWNJ in: می‌، ‌ها، ‌تر، ‌ترین، ‌ام، ‌اید، ‌ای and compounds (ام‌دی‌اف، آرام‌بند، لبه‌چسبانی، کافی‌بار، نمونه‌کار).
2. Persian ی/ک only. Persian digits everywhere visible. Phone as «۰۹۱۲ ۳۴۵ ۶۷۸۹» (4-3-4 groups, the usual Iranian way) in an LTR-isolated span.
3. **Dates are Solar Hijri.** Year field and footer year are شمسی: «۱۴۰۳»، «© ۱۴۰۵ پویا چوب». Never ۲۰۲۴/۲۰۲۶ on the Persian site (use `Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" })` for the footer).
4. Units the way a carpenter writes them: «سانت» and «میل» in descriptions («عمق ۶۰ سانت»، «ورق ۱۶ میل»)، «متر» for metres. Not «سانتی‌متر» in captions.
5. Hours the way Iranian business listings write them: «شنبه تا پنج‌شنبه، ۹ صبح تا ۶ عصر؛ جمعه‌ها تعطیل» [seen, a Balad listing for a Tehran carpentry shop: «۹:۳۰ صبح تا ۷ شب و جمعه‌ها تعطیل»]. Not «۹ تا ۱۸».
6. Visitors and the admin user are addressed with polite plural: «بزنید»، «ببینید»، «بنویسید». Use «بزنید», never «کلیک کنید» (works on phone and desktop).
7. Pooya speaks in first person singular on the public site («ساختم»، «کارگاهم»). Never «ما»، «تیم»، «مجموعه»، «شرکت». The admin speaks *to his wife*, so admin texts never use Pooya's first person (refer to «پویا» by name or stay neutral).
8. No «آیا» at the start of questions («آیا مطمئن هستید؟» is a calque). No «می‌باشد»، «جهت» (=for)، «توسط»، «گردید»، «نمایید».
9. **«در» vs «درب».** The trade writes «درب» everywhere («جنس درب»، «درب ریلی»). In written Persian «در» is correct and reads better, so: write «در/درها» in prose and labels. Exception: fixed counting compounds keep «درب» because that is how every Iranian says them: «دودرب»، «سه‌درب»، «چهاردرب» («کمد دودرب»). To avoid confusing «در» (door) with «در» (in), prefer the plural or a clear construction: «درها را ریلی ساختم»، «درِ آینه‌دار» (kasra allowed here), «جنس درها».
10. No ezafe «‌ی» after final ه («همه کارها»، «اندازه کار»، «درباره من»).

---

## 1. Glossary (95 terms): one spelling for this site

Columns: **site spelling** · meaning · **don't write** (variants seen on the web) · note.

### 1a. Materials and finishes

| # | Site spelling | Meaning | Don't write | Note |
|---|---|---|---|---|
| 1 | ام‌دی‌اف | MDF board | ام دی اف، امدیاف، MDF، ام.دی.اف | Most common spelling online is «ام دی اف» with spaces [seen]; ours adds ZWNJ. |
| 2 | ورق | board/sheet (generic) | تخته (for MDF) | «جنس ورق»، «ورق ۱۶ میل». |
| 3 | ام‌دی‌اف خام | raw MDF, to be painted/veneered | — | [seen] «مغز ورق کابینت ام دی اف از جنس ام دی اف خام است». |
| 4 | ام‌دی‌اف ملامینه | melamine‑faced MDF (the usual carcass) | ام‌دی‌اف روکش‌دار (vague)، ملامینه‌ای | Say the colour: «ام‌دی‌اف سفید» is fine shorthand. |
| 5 | نئوپان | particleboard | نیوپان، نئو پان | «نئوپان ملامینه» [seen]. Only if really used. |
| 6 | اچ‌دی‌اف | HDF | HDF، اچ دی اف | Rare on this site. |
| 7 | هایگلاس | high‑gloss acrylic‑faced MDF | های گلاس، های‌گلاس، هایگلس، High Gloss | Spec decision; both «هایگلاس» and «های گلاس» seen. |
| 8 | پلی‌گلاس | polyester high‑gloss sheet | پلی گلاس | Different from هایگلاس [seen]. Don't mix them up. |
| 9 | ممبران | PVC foil vacuum‑pressed on routed MDF | ممبرین، وکیوم (as main name)، ام‌دی‌اف ممبران | «ممبران» already means MDF + foil: «ام‌دی‌اف ممبران» is redundant. «وکیوم» is a known synonym [seen]; don't use it. |
| 10 | پولیشی | multi‑coat high‑gloss lacquer | پولیش‌شده، لاکی | «کابینت پولیشی سفید» [seen]. |
| 11 | رنگ پلی‌اورتان | PU paint | پلی اورتان، پلی‌یورتان | [seen]. «رنگ‌کاری پلی‌اورتان». |
| 12 | رنگ پلی‌استر | polyester paint | پلی استر | [seen]. |
| 13 | روکش چوب | natural wood veneer on MDF | روکش چوبی، روکش چوب طبیعی (ok but long) | Only for REAL veneer. [seen] definition: MDF with oak/beech/walnut veneer pressed on it. |
| 14 | روکش گردو / روکش بلوط / روکش راش | specific veneers | روکش گردویی، روکش بلوطی | Noun after روکش, not adjective. |
| 15 | طرح چوب | wood‑grain *melamine/print* (not real wood) | روکش چوب (when it isn't) | Accuracy rule: if it's printed, it's «طرح چوب». |
| 16 | تمام‌چوب | solid wood (whole piece) | تمام چوب، فول چوب | «کابینت تمام‌چوب». |
| 17 | چوب راش / چوب گردو / چوب بلوط | solid timber species | راشی، گردویی (as material) | Colour words «گردویی/بلوطی» are fine as COLOURS (see 1f). |
| 18 | اچ‌پی‌ال | HPL laminate (worktops) | HPL، اچ پی ال | Spoken: «فرمیکا» (brand used generically). Write «اچ‌پی‌ال»; «فرمیکا» only if the owner calls it that. |
| 19 | کورین | solid‑surface worktop | کورین‌ (no ZWNJ)، Corian | [seen] very common in spec lists. |
| 20 | کوارتز | engineered quartz worktop | کوارتس | [seen]. |
| 21 | سنگ | natural stone worktop | گرانیت (unless known) | «صفحه سنگ». |
| 22 | پی‌وی‌سی | PVC | PVC، پی وی سی | Edge band, foil. |
| 23 | شیشه دودی | smoked glass | شیشه‌ی دودی، شیشه رفلکس (different) | Already in seed. |
| 24 | شیشه مات | frosted glass | شیشه سندبلاست (ok trade, avoid) | |
| 25 | آینه قدی | full‑length mirror | آینه تمام‌قد | |
| 26 | حصیر | cane/rattan panel | حصیری (as noun) | «درِ حصیری» (adj) is fine. |
| 27 | مات / براق / نیمه‌براق | matt / gloss / semi‑gloss | مت، گلاس (as finish) | «طوسی مات»، «کرم براق». |
| 28 | بافت‌دار | textured surface | تکسچر، تکسچردار | «ام‌دی‌اف بافت‌دار»، «بافت پارچه‌ای». |

### 1b. Parts of a cabinet or wardrobe

| # | Site spelling | Meaning | Don't write | Note |
|---|---|---|---|---|
| 29 | بدنه | carcass/body | کارکس، باکس | «جنس بدنه» [seen, every spec list]. |
| 30 | در / درها | door(s) | درب (except دودرب…)، درِب‌ها | See rule 0.9. |
| 31 | نما | visible front (doors + drawer fronts) | فرانت | «نمای کشوها». |
| 32 | کابینت زمینی | base unit | کابینت پایینی، بیس | In running prose «ردیف پایین» is fine. |
| 33 | کابینت هوایی | wall unit | کابینت دیواری (confuses with کمد دیواری)، کابینت بالایی | In prose «ردیف بالا» is fine. |
| 34 | ستون | tall unit | کابینت ایستاده، کابینت قدی، تال یونیت | «ستون یخچال»، «ستون فر»، «ستون ویترین» (seed already uses ستون). |
| 35 | کشو | drawer | کِشو، کشوی (alone) | «دوکشو»، «سه‌کشو». |
| 36 | لولا | hinge | — | «لولا گازور» = standard concealed cup hinge [seen]; «لولا آرام‌بند» [seen]. |
| 37 | ریل | runner/slide | — | «ریل کشو». |
| 38 | ریل ساچمه‌ای | ball‑bearing runner | ریل ساچمه ای | [seen]. |
| 39 | ریل تاندم | concealed undermount runner | تاندوم، تاندم‌باکس (different product) | [seen] most kitchen spec lists say «ریل کشو: تاندم». |
| 40 | آرام‌بند | soft‑close | آرام بند، آرامبند، سافت‌کلوز | Spec decision; «ریل آرام‌بند»، «لولا آرام‌بند»، «جک آرام‌بند». |
| 41 | جک | lift‑stay/gas strut for lift‑up doors | جک کابینت (fine in speech) | «جک گازی»، «جک آرام‌بند» [seen]; listed as «لولا و جک: آرام‌بند» [seen]. |
| 42 | در بالارو | lift‑up door (wall unit) | در جکی، درب بالارو | [seen] «جکی/بالارو». |
| 43 | دستگیره | handle | هندل | |
| 44 | دستگیره مخفی | concealed/edge pull | دستگیره پنهان | [seen] «دستگیره مخفی پروفیلی». Also «بدون دستگیره». |
| 45 | دستگیره توکار | recessed handle | — | [seen] «دستگیره توکار طلایی». |
| 46 | یراق | hardware (hinges, runners, handles) | یراق‌آلات، یراق آلات | «یراق‌آلات» is catalogue language. «یراق طلایی/مشکی». |
| 47 | صفحه | worktop/countertop | کانتر (speech ok)، سنگ کابینت (only if stone)، صفحه روی کابینت (long) | «صفحه چوبی»، «صفحه کوارتز». |
| 48 | قرنیز | plinth/kickboard under base units | پاخور، پاخوری | Both are trade words; pick «قرنیز». |
| 49 | نوار لبه | edge banding | نوارلبه، لبه پی‌وی‌سی | Spec decision. |
| 50 | قاب | frame | فریم | «قاب‌دار» (frame‑and‑panel door)، «قاب چوبی». |
| 51 | طبقه | shelf inside a cabinet | قفسه (for a single shelf) | «قفسه» = a shelving unit/rack; «طبقه» = one shelf. |
| 52 | شلف | open wall shelf | شِلف‌های دیواری | Loanword, but it's what everyone says. |
| 53 | رگال | hanging rail in a wardrobe | میله لباس (speech ok)، چوب لباسی | |
| 54 | ویترین | glass‑front display unit | ویترینی (noun) | |
| 55 | جزیره | kitchen island | آیلند | |
| 56 | میز بار | breakfast bar | بار (alone)، کانتر بار | «اُپن» is the Iranian word for a half‑wall counter open to the living room; use «اپن» only for that. |
| 57 | بین‌کابینتی | backsplash zone between base and wall units | اسپلش، بک‌اسپلش | «کاشی بین‌کابینتی». |
| 58 | نور مخفی | concealed LED strip light | نورمخفی، لد، LED | «نوار ال‌ای‌دی» if a part must be named. «نوردار» (adj) ok. |
| 59 | هود مخفی / گاز صفحه‌ای / فر توکار / سینک | appliance terms | — | [seen] spec lists name these. Only if in the data. |
| 60 | توکار | built‑in | بیلت‌این | «یخچال و فر توکار». |
| 61 | سوپری | tall pull‑out pantry unit | پنتری | «بطری‌کش» = narrow pull‑out. |
| 62 | کنج | corner | گوشه (fine in prose) | «کابینت کنج»، «کنج آینه». |
| 63 | دیوارپوش | wall cladding panel | وال‌پنل | Already in seed. |
| 64 | شیاردار | fluted/grooved | فلوتد، فلوت (avoid) | «فلوت» is creeping into the trade; «شیاردار» is plain Persian and everyone understands it. |

### 1c. Products (categories and job types)

| # | Site spelling | Meaning | Don't write | Note |
|---|---|---|---|---|
| 65 | کابینت آشپزخانه | kitchen cabinets | کابینت آشپزخونه، کابینت‌های آشپزخانه | Category title. |
| 66 | کمد دیواری | built‑in wardrobe | کمددیواری، کمد توکار | Category title. |
| 67 | کمد ریلی / کمد لولایی | sliding / hinged‑door wardrobe | کمد کشویی (ambiguous)، کمد اسلایدی | [seen] «کمد دیواری ریلی/لولایی». «آکاردئونی» if folding. |
| 68 | اتاق لباس | walk‑in closet | کلوزت، کلوزت‌روم، واک‌این | |
| 69 | جاکفشی | shoe cabinet | جا کفشی | |
| 70 | میز تلویزیون | TV unit | میز تی‌وی، میز LED | «تی‌وی‌وال» only for a full wall unit [seen distinction]. |
| 71 | کافی‌بار | home coffee station | کافی بار، کافه‌بار، کافی‌شاپ خانگی | Category title: «کافی‌بار» (short). «کافی‌بار خانگی» ok in meta text. |
| 72 | کابینت روشویی | bathroom vanity | روشویی کابینتی، باکس روشویی | |
| 73 | پاتختی | nightstand | پا تختی، پاتختی‌ها (title) | Category title «پاتختی» (no dresser in the data). |
| 74 | دراور | chest of drawers | دراوِر | Only where one exists. |
| 75 | میز آرایش | dressing table | کنسول (different) | |
| 76 | جاقاشقی | cutlery insert inside a drawer | نظم‌دهنده، ارگانایزر، جداکننده قاشق و چنگال | «نظم‌دهنده» is a calque of "organizer". Household Persian says «جاقاشقی». |
| 77 | آشپزخانه یو‌شکل / ال‌شکل | U/L‑shaped kitchen | یوشکل (reads badly)، U شکل (Latin breaks the Lalezar H1) | ZWNJ after یو/ال. |

### 1d. Work and process words

| # | Site spelling | Meaning | Don't write | Note |
|---|---|---|---|---|
| 78 | کار | a job/project; also the work itself | پروژه | The craftsman's word. «۲۴ کار»، «کار قبلی». |
| 79 | نمونه‌کار / نمونه‌کارها | portfolio item(s) | نمونه کار، نمونه‌کار‌ها، پورتفولیو | Nav label «نمونه‌کارها». |
| 80 | اندازه‌گیری | measuring on site | متره، متر کردن (speech) | Verb: «اندازه را می‌گیرم» (not «اندازه‌گیری را انجام می‌دهم»). |
| 81 | طرح | design | دیزاین، طراحی (as a noun for the drawing) | «طرح سه‌بعدی» if needed. |
| 82 | برش | cutting boards | برشکاری | |
| 83 | لبه‌چسبانی | edge banding (process) | لبه چسبانی، نوارلبه‌زنی | |
| 84 | مونتاژ | assembly | اسمبل | |
| 85 | رنگ‌کاری | painting/lacquering | نقاشی | |
| 86 | نصب | installation | اینستال | |
| 87 | تنظیم درها | adjusting doors/hinges | رگلاژ (trade jargon; customers don't know it) | |
| 88 | اجرا | trade word for building + installing a job | — | Use only in «محل اجرا» (job sheet) and admin. Not in prose; prose says «ساختم/نصب کردم». |
| 89 | کار شده | "has been done / applied" (trade idiom) | اجرا شده (company register) | «دور کار نوار لبه کار شده»، «نور مخفی کار شده». Natural trade passive; fine in captions. |
| 90 | چیدمان داخلی | interior layout of a wardrobe | طراحی داخلی (= interior design) | Verb: «داخلش را با رگال و کشو چیدم». |

### 1e. Pricing words (for the team's understanding; **none of these appear on the site**, per A5)

| # | Term | Meaning |
|---|---|---|
| 91 | متر طول / متری | price per running metre of cabinet; «متری چند؟» is the first question every customer asks [seen in price guides] |
| 92 | پیش‌فاکتور | written quote before work |
| 93 | برآورد | estimate |
| 94 | بیعانه | deposit |
| 95 | ریز هزینه | itemised cost |

### 1f. Colour and finish names (use in titles and materials)

Iranian trade colour names, as they appear in job titles: «سفید صدفی» (warm off‑white) [seen]، «سفید یخچالی» (pure bright white) [seen]، «سفید نباتی» [seen]، «کرم»، «طوسی» (not «خاکستری» for cabinets) [seen]، «طوسی روشن»، «نوک‌مدادی» (dark charcoal grey) [trade usage]، «ذغالی»، «مشکی»، «زیتونی» [seen]، «سرمه‌ای»، «گردویی» / «گردویی روشن» [seen]، «بلوطی»، «ونگه» (very dark brown) [trade usage]، «طلایی» and «مشکی» for hardware («یراق طلایی»).
Rule: colour follows material: «هایگلاس سفید»، «ممبران زیتونی»، «ام‌دی‌اف طوسی مات». Only use a colour name the owner's data or photos support; don't upgrade «سفید» to «سفید صدفی» on a guess.

---

## 2. How Iranian cabinet makers title and describe finished work

### 2a. What I saw (paraphrased, register noted)

- **Job titles on company portfolio pages** [seen, novincabinco, arshamdecor, salamsakhteman]: «کابینت ممبران سفید صدفی»، «کابینت ممبران زیتونی (وکیوم)»، «کابینت ممبران گردویی روشن»، «کابینت ممبران طوسی سفید»، «کابینت پولیشی سفید»، «کابینت چوبی راش»، «ویترین کابینت کلاسیک سفید»، «کمد دیواری اتاق نوجوان»، «کمد دیواری ریلی سفید نباتی با ام‌دی‌اف براق»، «کمد دیواری کشودار با درب ریلی»، «کمد دیواری ام‌دی‌اف سفید با کشوهای طلایی و دستگیره توکار طلایی». Pattern: **product + material/finish + colour (+ one feature)**. No verb, no praise word in the core; the SEO noise is bolted on after it («مدل جدید ۲۰۲۴»، «+ ۱۰ عکس اجرایی»، «لاکچری»، «به همراه مشخصات😍»، «طراحی و اجرا توسط تیم…»).
- **Spec lists under each job** [seen, novincabinco]: «جنس بدنه: ام دی اف سفید · جنس درب: ممبران صدفی · جنس صفحه روی کابینت: اچ پی ال · لولا و جک: آرام بند · ریل کشو: تاندم · سینک: دو لگن استیل · هود: مخفی · گاز: پنج شعله رومیزی». Short labels, colon, value. This is the natural shape of a «مشخصات» block.
- **Instagram pages of workshops** [seen via imginn snippets]: posts labelled «نمونه کار اجرا شده» with style tags (نئوکلاسیک، ممبران) and the city; one page's captions talk about «رضایت کارفرما» and "the result the client had in mind". That is company talk. **[trade usage]** A typical workshop caption is: a title line, a few «جنس…:» lines, «اجرا شده در [محله]»، then hashtags and «جهت سفارش دایرکت/تماس». We keep the first three parts and drop the sales line.
- **Business listings** [seen, Balad]: the name says the trade plainly («نجاری سیروس»، «نجاری و کابینت حامدی»، «ساخت کمد و کابینت قلعه نوعی»)، then a short list of what they make («کابینت، درب و دکوراسیون»)، then hours («۹:۳۰ صبح تا ۷ شب، جمعه‌ها تعطیل»).

### 2b. Rules for Pooya's site

**Title** (3–6 words): [what] + [the one thing that makes it this job]. No verb, no praise, no year, no «مدل».
- Good: «آشپزخانه سفید با قاب بلوط»، «کمد ریلی گردو و کرم»، «پاتختی طوسی با پایه فلزی»، «کافی‌بار نئوکلاسیک مشکی»، «جاقاشقی بلوط و گردو».
- Bad: «آشپزخانه رویایی»، «کمد شیک و لاکچری مدل ۱۴۰۴»، «پروژه سعادت‌آباد»، «نظم‌دهنده چوبی داخل کشو».

**Summary** (card line, one sentence, ≤ 90 characters): the materials or the layout in plain words, with a verb or as a clean noun phrase, never a fragment that pretends to be a sentence.
- «درهای هایگلاس سفید در قاب بلوط، با میز بار از همان چوب.»

**Description** («شرح کار», 1–3 sentences, first person past tense): sentence 1 = what and why (the constraint of that room); sentence 2 = the notable detail (material, hardware, light); optional sentence 3 = context. Verbs a craftsman uses: «ساختم»، «زدم»، «کار کردم»، «نصب کردم»، «گذاشتم»؛ trade passive «کار شده» is fine for an applied detail.
- «جلوی کمد جای باز شدن در لولایی نبود، برای همین درها را ریلی ساختم. درها روکش گردو و کرم مات‌اند و ریل‌ها آرام‌بند.»
- Never: «…فراهم می‌کند»، «نقطه تمرکز»، «در قلب خانه»، «حال‌وهوا»، «زبان طراحی»، «تجربه‌ای متفاوت»، a final sentence without a verb.

**Materials list** («متریال», one item per chip/line): «[جنس] [رنگ/پرداخت]»، doors first, then body, worktop, hardware. Items from the data only, no brands unless the owner gave them.
- «هایگلاس سفید»، «روکش بلوط»، «ام‌دی‌اف طوسی مات»، «صفحه کوارتز»، «ریل آرام‌بند»، «یراق طلایی».

**Job sheet** (the «مشخصات کار» block on the project page; see §6 for why not «برگه کار»): labels «دسته» · «متریال» · «محل اجرا» · «سال». Values plain: «کمد دیواری» · «روکش گردو، ام‌دی‌اف کرم مات» · «سعادت‌آباد» · «۱۴۰۳».
- Not «سال ساخت»: on Divar and in every Iranian real‑estate ad «سال ساخت» means *the building's* construction year. Next to «محل اجرا», plain «سال» is unambiguous.

### 2c. One craftsman vs a company

| A company writes | Pooya writes |
|---|---|
| «طراحی، تولید و اجرا توسط تیم خبره…» | «خودم ساختم و نصب کردم.» (or nothing: the site is his) |
| «کارفرمای محترم»، «رضایت مشتری» | doesn't mention the client, or «صاحب‌خانه» / «مشتری» when needed |
| «اجرای انواع کابینت با بهترین متریال» | names the actual material of that job |
| «مدل جدید و لاکچری ۲۰۲۴» | «سال: ۱۴۰۳» in the job sheet |
| «مجموعه ما با ۱۰ سال سابقه…» | «۱۵ سال سابقه» as a plain fact in the byline |
| «جهت سفارش و مشاوره رایگان تماس بگیرید» | nothing (A5); contact facts live on the Contact page |

---

## 3. How a craftsman presents himself (briefly, without sales talk)

What I saw: listings and company pages say «با ۱۰ سال سابقه کاری در زمینه طراحی و اجرای انواع کابینت» [seen], «طراحی، ساخت و نصب انواع کابینت و کمد دیواری» [seen, Balad/Sanjagh‑type listings], then a list of neighbourhoods served [seen, «سعادت‌آباد، صادقیه، شهرک غرب، پونک…»]. The words that make it sound corporate are «در زمینه»، «انواع»، «کلیه»، «تخصصی»، «خدمات».

For Pooya (all facts from the data: name, «نجار», tagline, experienceYears 15, serviceArea «تهران و حومه», address «تهران»):
- **Name line / wordmark:** «پویا چوب».
- **One plain line under it (tagline):** «ساخت کابینت و کمد دیواری در تهران» (keep, spec decision).
- **Byline:** «پویا، نجار» + «۱۵ سال سابقه · تهران و حومه».
- **About intro (one sentence):** «پویا هستم، نجار. کارگاهم در تهران است و بیشتر کابینت آشپزخانه و کمد دیواری می‌سازم.» («بیشتر» is true: 8 kitchen + 9 wardrobe of 24 jobs.)
- **Experience:** «۱۵ سال سابقه» or «۱۵ سال است این کار را می‌کنم». Never «۱۵+»، «بیش از ۱۵ سال»، «سابقه درخشان».
- **Service area:** label «محدوده کار», value «تهران و حومه». Not «محدوده خدمات‌رسانی».
- **Instagram bio, if the family wants one consistent with the site:** «پویا چوب | کابینت، کمد دیواری، کافی‌بار | کارگاه در تهران» + the site link. No «سفارش در دایرکت».
- Drop «من» at the start: «پویا هستم» is how an Iranian introduces himself; «من پویا هستم» sounds like "I am Pooya".

---

## 4. Do / don't: translated, office or cliché Persian → natural Persian

| # | Where | Don't | Do |
|---|---|---|---|
| 1 | nav | درباره ما | درباره من |
| 2 | nav | تماس با ما | تماس |
| 3 | nav/breadcrumb | خانه (on a site about houses it reads "house") | صفحه اول |
| 4 | buttons | مشاهده نمونه‌کارها | نمونه‌کارها / دیدن نمونه‌کارها |
| 5 | links | مشاهده همه / نمایش همه | همه کارها / همه ۲۴ کار |
| 6 | anywhere | پروژه | کار |
| 7 | headings | پروژه‌های شاخص / منتخب / گلچین | چند نمونه کار |
| 8 | headings | گالری / گالری تصاویر | نمونه‌کارها / عکس‌ها |
| 9 | headings | دسته‌بندی‌ها / کتگوری‌ها | (no heading needed) or «کارهایی که می‌سازم» |
| 10 | filter | فیلتر بر اساس دسته‌بندی | (chips speak for themselves; aria «دسته‌ها») |
| 11 | filter chip | نمایش همه | همه |
| 12 | caption | تصویر | عکس |
| 13 | gallery | تصویر بعدی / تصویر قبلی | عکس بعدی / عکس قبلی |
| 14 | gallery | تصویر ۲ از ۳ / تصویر شماره ۰۲ | عکس ۲ از ۳ |
| 15 | gallery error | خطا در بارگذاری تصویر | عکس باز نشد |
| 16 | project H2 | درباره این پروژه / جزئیات پروژه / توضیحات | شرح کار |
| 17 | job sheet title | برگه کار / مشخصات فنی / اطلاعات پروژه | مشخصات کار |
| 18 | job sheet | دسته‌بندی | دسته |
| 19 | job sheet | متریال‌های به‌کاررفته / مواد اولیه | متریال |
| 20 | job sheet | سال ساخت / تاریخ اجرا | سال |
| 21 | job sheet | لوکیشن / موقعیت | محل اجرا |
| 22 | related | پروژه‌های مرتبط / کارهای مشابه | نمونه‌های دیگر کمد دیواری (category name) |
| 23 | related link | مشاهده همه موارد این دسته | همه کارهای این دسته |
| 24 | pager | پروژه بعدی / پست قبلی | کار بعدی / کار قبلی |
| 25 | share | به اشتراک بگذارید / اشتراک‌گذاری این صفحه | اشتراک‌گذاری |
| 26 | share fallback | کپی کردن آدرس صفحه | کپی لینک |
| 27 | share toast | لینک با موفقیت کپی شد! | لینک کپی شد |
| 28 | share error | کپی لینک امکان‌پذیر نیست | لینک کپی نشد؛ از نوار آدرس کپی کنید. |
| 29 | works lead | با فیلتر دسته‌بندی، سریع به نمونه‌های نزدیک به نیاز خود برسید | ۲۴ کار در ۴ دسته. روی هر عکس بزنید تا شرح و متریالش را ببینید. |
| 30 | empty state | هیچ موردی یافت نشد / به‌زودی… | هنوز کاری در این دسته نگذاشته‌ام. |
| 31 | card fallback | بدون تصویر / تصویر موجود نیست | بدون عکس |
| 32 | 404 H1 | صفحه مورد نظر یافت نشد / خطای ۴۰۴ | این صفحه پیدا نشد (or, with the plaque: «این کوچه پلاک ۴۰۴ ندارد.») |
| 33 | 404 text | ممکن است لینک منقضی شده باشد | شاید نشانی عوض شده باشد. |
| 34 | 404 button | بازگشت به صفحه اصلی | صفحه اول |
| 35 | skip link | پرش به محتوا | رفتن به محتوای اصلی |
| 36 | contact labels | تلفن تماس / شماره تماس ما | تلفن |
| 37 | contact labels | ارسال پیام در واتساپ / چت در واتساپ | پیام در واتساپ |
| 38 | contact labels | ما را در اینستاگرام دنبال کنید | اینستاگرام (+ handle) |
| 39 | contact labels | ساعات کاری / ساعت پاسخ‌گویی | ساعت کاری |
| 40 | contact labels | آدرس دفتر مرکزی / موقعیت | نشانی کارگاه |
| 41 | contact labels | محدوده خدمات‌رسانی | محدوده کار |
| 42 | contact labels | اطلاعات تکمیلی / اطلاعات تماس | (drop) / تماس |
| 43 | footer | کلیه حقوق مادی و معنوی محفوظ است | © ۱۴۰۵ پویا چوب |
| 44 | footer | طراحی و توسعه توسط … | (drop) |
| 45 | footer | ۲۰۲۶ | ۱۴۰۵ (Solar Hijri) |
| 46 | prose | ارائه خدمات طراحی و ساخت | کابینت و کمد دیواری می‌سازم |
| 47 | prose | انواع کابینت / کلیه مصنوعات چوبی | name the actual products |
| 48 | prose | با کیفیت بالا / بی‌نظیر / لاکچری / شیک | (say the material or detail instead) |
| 49 | prose | در قلب خانه / نقطه تمرکز / زبان طراحی | (concrete fact) |
| 50 | prose | فراهم می‌کند / امکان‌پذیر است | دارد / می‌شود |
| 51 | prose | توسط من ساخته شد | ساختم |
| 52 | prose | می‌باشد / گردید | است / شد |
| 53 | prose | جهت نمایش ظروف | برای ظرف‌های نمایشی |
| 54 | prose | با ما در تماس باشید / همین حالا تماس بگیرید | (none: A5) |
| 55 | prose | مشاوره رایگان / سفارش / قیمت مناسب | (none: A5) |
| 56 | prose | از … تا … decorative range («از کنج دنج تا ویترین») | two plain facts |
| 57 | prose | به اندازه خانه شما (slogan) | (drop) |
| 58 | prose | کلیک کنید | بزنید |
| 59 | alt text | تصویر آشپزخانه مدرن زیبا | آشپزخانه سفید با قاب بلوط و میز بار (what's in the frame) |
| 60 | alt text | عکس شماره ۱ | {title}، عکس ۱ |
| 61 | meta title | پویا چوب — بهترین کابینت‌ساز تهران | پویا چوب \| ساخت کابینت و کمد دیواری در تهران |
| 62 | WhatsApp prefill | سلام، می‌خواهم درباره یک پروژه مشورت بگیرم | سلام |

---

## 5. Admin vocabulary (for Pooya's wife, on her phone)

General: short, polite plural, everyday words a phone user knows from Instagram/Divar Persian UI. One primary action per screen. Messages say what happened, then what to do. No technical words (اسلاگ، آدرس صفحه، API، فایل JSON، بلاب، آیدی محصول). Admin never speaks as Pooya.

| Concept | Label (button / field) | Messages and helper lines | Avoid |
|---|---|---|---|
| admin name | مدیریت سایت | page title «مدیریت سایت پویا چوب» | پنل ادمین، داشبورد |
| nav items | کارها · دسته‌ها · تماس و معرفی | «تماس و معرفی» holds phone, WhatsApp, Instagram, address, hours, about texts, portrait | تنظیمات (too vague for her), مدیریت محتوا |
| view site | دیدن در سایت | per work: opens its page; header: «دیدن سایت» | مشاهده سایت، پیش‌نمایش |
| log in | ورود | page: «برای ورود، رمز را بنویسید.» | ورود به حساب کاربری، لاگین |
| password | رمز | placeholder none | رمز عبور (ok, but «رمز» is shorter), کلمه عبور، گذرواژه |
| show password | نشان دادن رمز / پنهان کردن رمز | (eye button aria) | |
| wrong password | — | «رمز اشتباه است. دوباره بنویسید.» | نام کاربری یا رمز عبور نامعتبر است |
| session expired | — | «برای ادامه، دوباره وارد شوید.» | توکن منقضی شده، احراز هویت ناموفق |
| log out | خروج | (no confirm needed) | خروج از حساب کاربری |
| project | کار | list title «کارها»; count «۲۴ کار» | پروژه، آیتم، پست |
| new work | کار جدید | button «+ کار جدید»; page title «کار جدید» | افزودن پروژه جدید، ایجاد |
| edit | ویرایش | page title «ویرایش «آشپزخانه سفید با قاب بلوط»» | اصلاح، آپدیت |
| title | اسم کار | helper «کوتاه و روشن، مثلاً: کمد ریلی گردو و کرم» · error «اسم کار را بنویسید.» | عنوان، تایتل |
| short line | یک خط توضیح | helper «زیر عکس، در فهرست کارها دیده می‌شود.» | خلاصه، توضیح کوتاه (ok), اسنیپت |
| description | شرح کار | helper «دو سه جمله از زبان پویا، مثلاً: «جلوی کمد جای باز شدن در نبود، برای همین درها را ریلی ساختم.»» | توضیحات، دیسکریپشن، متن کامل |
| materials | متریال | helper «هر کدام را جدا بنویسید، مثلاً: هایگلاس سفید، روکش بلوط، ریل آرام‌بند» | جنس و متریال، تگ‌ها |
| place | محل اجرا | helper «محله یا شهر، مثلاً: سعادت‌آباد. اگر نمی‌خواهید، خالی بگذارید.» | لوکیشن، آدرس پروژه |
| year | سال | helper «سال شمسی، مثلاً ۱۴۰۳» | سال ساخت، تاریخ |
| category | دسته | field «دسته این کار» · error «یک دسته انتخاب کنید.» | دسته‌بندی، کتگوری |
| featured | در صفحه اول هم باشد | helper «اگر روشن باشد، این کار در صفحه اول سایت هم دیده می‌شود.» · toast «این کار حالا در صفحه اول هم هست.» / «این کار دیگر در صفحه اول نیست.» | ویژه، فیچرد، شاخص، بهترین کارهایتان |
| photos section | عکس‌ها | helper «عکس اول، عکس اصلی کار است.» | گالری، رسانه |
| upload | افزودن عکس | helper «از گالری گوشی انتخاب کنید. لازم نیست عکس را کوچک کنید.» · desktop extra «یا عکس‌ها را بکشید و اینجا بیندازید.» | آپلود، بارگذاری تصویر، «همین‌جا رها کنید» |
| uploading | — | «در حال فرستادن عکس‌ها… (۲ از ۵)» | در حال آپلود، در حال بارگذاری |
| upload failed | — | «این عکس فرستاده نشد. دوباره امتحان کنید.» | خطا در آپلود فایل |
| wrong file | — | «این فایل عکس نیست. یک عکس انتخاب کنید.» | فرمت فایل نامعتبر است |
| main photo | عکس اصلی | badge «عکس اصلی»; button on other photos «اصلی کن» · helper «عکس اصلی روی کارت کار و بالای صفحه آن دیده می‌شود.» | تصویر شاخص، کاور، تامبنیل |
| photo order | ترتیب عکس‌ها | buttons «جلوتر» / «عقب‌تر» (aria «یک عکس جلوتر» / «یک عکس عقب‌تر») | جابه‌جایی به جلو، ترتیب نمایش |
| work order | ترتیب کارها | buttons «بالاتر» / «پایین‌تر» · helper «همین ترتیب در سایت دیده می‌شود.» · toast «ترتیب ذخیره شد.» | انتقال به بالا، سورت |
| photo alt | توضیح عکس | helper «اختیاری. بنویسید در عکس چه دیده می‌شود.» | متن جایگزین، alt |
| replace photo | عوض کردن عکس | — | تعویض تصویر |
| delete photo | حذف عکس | no confirm needed if undo exists; else «این عکس حذف شود؟» | |
| save | ذخیره | on forms: «ذخیره» (sticky at the bottom on phone) | ثبت، اعمال تغییرات، سابمیت |
| saved | — | «ذخیره شد و روی سایت رفت.» (if the public site needs time: «ذخیره شد. تا یکی دو دقیقه دیگر روی سایت دیده می‌شود.») | عملیات با موفقیت انجام شد، به‌روزرسانی شد |
| new work saved | — | «کار جدید ذخیره شد و روی سایت رفت.» + link «دیدن در سایت» | |
| save failed | — | «ذخیره نشد. اینترنت را نگاه کنید و دوباره امتحان کنید.» | خطای سرور ۵۰۰، خطایی رخ داده است |
| required | لازم | marker «(لازم)» next to the label; optional fields «(اختیاری)» | الزامی، ضروری، * alone |
| unsaved changes | — | «تغییرها هنوز ذخیره نشده‌اند. بدون ذخیره بیرون می‌روید؟» buttons «ماندن» / «بیرون رفتن» | آیا مطمئن هستید که می‌خواهید صفحه را ترک کنید؟ |
| delete | حذف | confirm title «این کار حذف شود؟» body ««{اسم کار}» با همه عکس‌هایش پاک می‌شود و دیگر برنمی‌گردد.» buttons «بله، حذف شود» / «انصراف» · toast «حذف شد.» | آیا مطمئن هستید؟، قابل بازگرداندن نیست |
| cancel | انصراف | — | لغو عملیات، کنسل |
| back | برگشت | link «برگشت به کارها»; in RTL the back arrow sits on the right and points right (→) | بازگشت به صفحه قبل |
| category CRUD | دسته جدید · اسم دسته · ذخیره · حذف | helper «کارها در سایت با همین دسته‌ها جدا می‌شوند، مثلاً کابینت آشپزخانه، کمد دیواری.» · delete blocked: «این دسته هنوز ۳ کار دارد. اول آن کارها را به دسته دیگری ببرید یا حذفشان کنید.» · confirm «دسته «پاتختی» حذف شود؟» | ثبت دسته، دسته‌بندی جدید |
| category photo | عکس دسته | helper «در صفحه اول، روی کارت این دسته دیده می‌شود.» | کاور دسته |
| category text | یک خط درباره این دسته | — | توضیحات دسته |
| business name | اسم سایت | helper «همان که بالای سایت نوشته می‌شود: پویا چوب» | نام کسب‌وکار، برند |
| tagline | یک خط زیر اسم سایت | helper «مثلاً: ساخت کابینت و کمد دیواری در تهران» | شعار، تگ‌لاین |
| phone | شماره تلفن | helper «همین شماره روی سایت نوشته می‌شود.» · error «شماره درست نیست؛ مثل ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.» | تلفن تماس، شماره همراه (ok) |
| WhatsApp | شماره واتساپ | helper «اگر خالی بماند، واتساپ روی سایت نشان داده نمی‌شود.» | واتس‌اپ، وات‌ساپ |
| Instagram | آیدی اینستاگرام | helper «بدون @؛ مثلاً pooyachoob» | نام کاربری اینستاگرام، لینک پیج |
| address | نشانی کارگاه | helper «کوتاه، مثلاً: تهران» | آدرس (fine in speech, but site uses نشانی)، لوکیشن |
| service area | محدوده کار | helper «مثلاً: تهران و حومه» | محدوده خدمات |
| hours | ساعت کاری | helper «مثلاً: شنبه تا پنج‌شنبه، ۹ صبح تا ۶ عصر» | ساعات کاری، ساعت پاسخ‌گویی |
| years | سال‌های سابقه | helper «فقط عدد، مثلاً ۱۵» | چند سال سابقه کار دارید؟ (speaks to Pooya) |
| portrait | عکس پویا | helper «یک عکس عمودی از پویا در کارگاه؛ در صفحه درباره من دیده می‌شود.» (use ownerName) | عکس شما، پرتره، آواتار |
| about intro | معرفی کوتاه | helper «یکی دو جمله از زبان پویا؛ در صفحه اول و درباره من می‌آید.» | معرفی کوتاه شما |
| about body | متن درباره من | helper «چند بند کوتاه. برای بند تازه، یک خط خالی بگذارید.» | معرفی کامل، بیو |
| hero line | تیتر صفحه اول | helper «جمله بزرگ بالای صفحه اول.» | هیرو، تیتر بزرگ (ok) |
| loading | — | «چند لحظه صبر کنید…» | در حال بارگذاری… (ok but stiff), لودینگ |
| try again | دوباره امتحان کنید | as a button: «دوباره» | تلاش مجدد |
| empty works | — | «هنوز کاری نگذاشته‌اید. با دکمه «کار جدید» اولین کار را بگذارید.» | اولین کارتان را اضافه کنید تا سایت جان بگیرد |
| empty category | — | «هنوز دسته‌ای نساخته‌اید.» | موردی یافت نشد |
| no photos yet | — | «هنوز عکسی نگذاشته‌اید. با «افزودن عکس» از گالری گوشی انتخاب کنید.» | |
| network down | — | «اینترنت وصل نیست یا سایت جواب نمی‌دهد. کمی بعد دوباره امتحان کنید.» | خطای شبکه |
| file too big (if the server rejects) | — | «این عکس خیلی حجیم است. یک عکس دیگر انتخاب کنید.» | حجم فایل بیش از حد مجاز است |

Verb choices behind the table: «گذاشتن» for posting a work/photo (how everyone says "post" on Instagram: «پست گذاشتم»)، «فرستادن» for uploading (avoids both «آپلود» and stiff «بارگذاری»)، «حذف» for delete (universal in Persian app UIs)، «ذخیره» for save. Confirmations use the subjunctive question «… حذف شود؟», which is the natural Persian UI form; it replaces «آیا مطمئن هستید؟».

---

## 6. Review of copy-rewrite.md and SPEC seed copy

Status column: **OK** keep · **FIX** use the replacement · **A5** removed by the portfolio rule (no sales, no promises).

### 6a. SPEC.md decisions and seed copy

| Where | Current | Status | Replacement / note |
|---|---|---|---|
| tagline | ساخت کابینت و کمد دیواری در تهران | OK | |
| heroTitle | ساخت کابینت آشپزخانه، کمد دیواری و کافی‌بار در تهران | OK | Natural, carries the search words. |
| heroSubtitle | اندازه را خودم در محل می‌گیرم و ساخت و نصب، همه زیر نظر خودم است. | FIX | «و … و … ، همه» is clumsy and «زیر نظر خودم است» is office‑ish. → «اندازه را خودم در محل می‌گیرم، در کارگاه خودم می‌سازم و خودم نصب می‌کنم.» |
| aboutIntro | من پویا هستم، نجار. کار را با اندازه‌گیری در خانه شما شروع می‌کنم و تا روز نصب خودم پای کار هستم. | FIX + A5 | «من پویا هستم» sounds translated; «در خانه شما» pitches to a customer. → «پویا هستم، نجار. کارگاهم در تهران است و بیشتر کابینت آشپزخانه و کمد دیواری می‌سازم.» |
| aboutBody ¶1 (copy #5) | …کافی‌بار خانگی، پاتختی و دراور هم سفارش می‌گیرم. هر کار را برای همان دیوار و همان اندازه می‌سازم، نه از روی طرح آماده. | FIX + A5 | «سفارش می‌گیرم» is sales; no dresser in the data; «برای همان دیوار و همان اندازه» is awkward. → «کابینت آشپزخانه و کمد دیواری می‌سازم؛ کافی‌بار و پاتختی هم. هر کار را برای همان جا و همان اندازه می‌سازم و طرح آماده و کاتالوگی کار نمی‌کنم.» («… کار نمی‌کنم» = trade idiom for "I don't do …") |
| aboutBody ¶2 | اول می‌آیم و فضا را اندازه می‌گیرم. بعد جنس ورق، رنگ، یراق و بودجه را با هم مشخص می‌کنیم. ساخت در کارگاه خودم انجام می‌شود و از برش تا نصب، خودم بالای کار هستم. | FIX + A5 | Budget/consultation talk is A5; «ساخت … انجام می‌شود» is the banned needless passive. → «همه کارها را در کارگاه خودم می‌سازم و از برش تا نصب، خودم بالای کار هستم.» |
| aboutBody ¶3 | عکس فضا و اندازه تقریبی را در واتساپ بفرستید یا تلفن بزنید تا برای بازدید هماهنگ کنیم. | A5 | Delete the paragraph. |
| address | تهران | OK | |
| hours | شنبه تا پنج‌شنبه، ساعت ۹ تا ۱۸ | FIX | → «شنبه تا پنج‌شنبه، ۹ صبح تا ۶ عصر» (how listings and people say it). |
| portrait alt | پویا در کارگاهش، پشت میز کار، با مداد روی یک درِ کابینت گردویی | FIX | «با مداد روی یک در» has no verb. → «پویا پشت میز کار در کارگاهش؛ با مداد روی درِ گردویی یک کابینت خط می‌زند.» |
| experience in byline | `${faNum(y)} سال سابقه` | OK | «۱۵ سال سابقه». |
| works H1 / lead | نمونه‌کارها / «۲۴ کار در ۴ دسته. روی هر عکس بزنید تا شرح و متریالش را ببینید.» | OK | |
| project H2 | شرح کار | OK | |
| job sheet name (dec. 8) | برگه کار | FIX | Nobody in the trade says «برگه کار» for this; portfolio pages say «مشخصات» [seen: «تصاویر و مشخصات»، «به همراه مشخصات»]. → «مشخصات کار». |
| job sheet labels | دسته · محل اجرا · سال ساخت · متریال | FIX | «سال ساخت» = building year in Iranian property ads. → «دسته · متریال · محل اجرا · سال». |
| figcaption | عکس ۲ از ۳ | OK | |
| pager | کار قبلی / کار بعدی | OK | |
| related link | همه کارهای این دسته | OK | |
| 404 plaque H1 | این پلاک در این کوچه نیست. | FIX | Literal and a little stiff. A postman would say "this alley has no such number": → «این کوچه پلاک ۴۰۴ ندارد.» |
| 404 text | شاید نشانی عوض شده باشد. | OK | |
| 404 H2 | شاید دنبال این‌ها بودید | OK | |
| 404 actions | (صفحه اصلی / نمونه‌کارها) | FIX | «صفحه اول» · «نمونه‌کارها». |
| share | اشتراک‌گذاری / لینک کپی شد | OK | The usual wording in Persian‑language app menus (not verified in this session). Fallback button «کپی لینک». |
| WhatsApp prefill (A5) | سلام | OK | |
| FAQ, «قیمت را این‌طور حساب می‌کنم», ask block «یکی شبیه همین می‌خواهید؟» | — | A5 | Remove. |
| PROCESS steps (About «روش کار») | بازدید و اندازه‌گیری … قیمت را قبل از شروع، کتبی می‌دهم … | A5 | Delete the visit/price promises. If a «روش کار» block stays, only plain facts: «اندازه‌گیری: اندازه را خودم در محل می‌گیرم.» · «ساخت: در کارگاه خودم، از برش تا مونتاژ.» · «نصب: خودم نصب می‌کنم و درها و کشوها را تنظیم می‌کنم.» |
| category title nightstand | پاتختی و دراور | FIX | No dresser among its 4 jobs. → «پاتختی». |
| category title coffee | کافی‌بار خانگی | FIX (minor) | Chip/heading «کافی‌بار»; keep «کافی‌بار خانگی» in meta descriptions for search. |

### 6b. copy-rewrite.md rows still sounding translated, unnatural or wrong

| Row | Current proposal | Problem | Replacement |
|---|---|---|---|
| Label set | «خانه · نمونه‌کارها · درباره من · تماس» | SPEC dec. 10 already drops «خانه» from nav; in breadcrumbs «خانه» reads "house" on this site | breadcrumb root «صفحه اول» |
| Label set | «سفارش کار مشابه»، «قیمت را این‌طور حساب می‌کنم»، «تماس: {phone}» buttons | A5 | remove |
| Label set | Project meta «سال ساخت» | building‑year ambiguity | «سال» |
| #3 | «…اندازه‌گیری را خودم در محل انجام می‌دهم.» | light‑verb office style | «اندازه را خودم در محل می‌گیرم.» |
| #3 (meta description) | «کارگاه نجاری در تهران. … می‌سازم.» | first person in a meta description reads oddly in Google, and it has no «پویا چوب» | home meta: «نمونه‌کارهای پویا چوب، کارگاه نجاری پویا در تهران: کابینت آشپزخانه، کمد دیواری، کافی‌بار و پاتختی، با عکس و شرح هر کار.» |
| #4 | «من پویا هستم، نجار…» | see 6a | «پویا هستم، نجار. …» |
| #10 kitchen | «هایگلاس، ام‌دی‌اف و روکش چوب؛ با جزیره، میز بار یا ستون یخچال و فر.» | hi‑gloss *is* MDF, so the list is lopsided; fragment | «درهای هایگلاس، ام‌دی‌اف مات یا روکش چوب؛ بعضی با جزیره، میز بار یا ستون یخچال و فر.» |
| #11 wardrobe | «داخل کمد را با رگال، قفسه و کشو تقسیم می‌کنم.» | «تقسیم می‌کنم» is not how carpenters say it; «قفسه» vs «طبقه» | «داخلش را با رگال، طبقه و کشو می‌چینم.» |
| #12 coffee | «یک کنج یا ستون برای لوازم قهوه و چای؛ ساده با در حصیری، یا نئوکلاسیک با ویترین شیشه‌ای.» | OK, slightly long | «گوشه‌ای برای لوازم قهوه و چای؛ ساده با درِ حصیری، یا نئوکلاسیک با ویترین.» |
| #14 | «…کنار ورودی یک ویترین شیشه‌ای هست برای ظرف‌هایی که می‌خواهید دیده شوند.» | «می‌خواهید» addresses the visitor about someone else's kitchen | «…کنار ورودی هم یک ویترین شیشه‌ای برای ظرف‌های نمایشی ساختم.» |
| #18 + seed title | «جداکننده قاشق و چنگال…»، title «نظم‌دهنده چوبی داخل کشو» | «نظم‌دهنده» is a calque of "organizer"; households say «جاقاشقی» | title «جاقاشقی چوبی داخل کشو»؛ summary «جاقاشقی بلوط و گردو، به اندازه داخل همان کشو.»؛ description «این جاقاشقی‌ها را از چوب بلوط و گردو، درست به اندازه داخل همان کشو می‌سازم. توی کشو تکان نمی‌خورند و جای بی‌استفاده نمی‌ماند.» (also fix alt texts «نظم‌دهنده…» → «جاقاشقی…») |
| #19 | «…برای همین در ریلی ساختم. درها روکش گردو و کرم مات است و ریل‌ها آرام‌بند؛ در بی‌صدا بسته می‌شود.» | «در ریلی ساختم» reads "I built in rail"; «درها … است» agreement | «جلوی کمد جای باز شدن در لولایی نبود، برای همین درها را ریلی ساختم. درها روکش گردو و کرم مات‌اند و ریل‌ها آرام‌بند، برای همین بی‌صدا بسته می‌شوند.» |
| #20 | «درهای سفید ساده با قاب چوبی. کنار کمد…» | first sentence has no verb | «درها سفید ساده‌اند با قاب چوبی. کنار کمد یک کنج آینه با دراور دوکشو ساختم که جای اضافه نمی‌گیرد.» |
| #21 | «…دو ستون ویترین با شیشه دودی دو طرفش، جای جام و بطری است.» | «جام و بطری» reads as wine glasses and bottles: avoid on an Iranian public site | «…دو ستون ویترین با شیشه دودی دو طرفش، جای لیوان و ظرف‌های نمایشی است.» Summary: «طاق چوبی نوردار بین دو ویترین شیشه‌ای، در یک آشپزخانه نئوکلاسیک.» |
| #22 | «بدنه ممبران مشکی با درهای شیاردار و یراق طلایی، کنار آشپزخانه سفید.» | fragment | «بدنه را ممبران مشکی ساختم، با درهای شیاردار و یراق طلایی، کنار یک آشپزخانه سفید. قفسه‌های نوردار جای لوازم قهوه و چای است.» Title/summary: «شیاردار», never «فلوتد». |
| #24 | «…پایه‌های فلزی مورب، سبک میدسنچری دارد.» | agreement (plural subject, singular verb) | «روکش بافت‌دار طوسی، اثر انگشت و خط‌وخش را کمتر نشان می‌دهد. پایه‌های فلزی مورب دارد، به سبک میدسنچری.» |
| #25 | «…این عکس در خانه مشتری گرفته شده.» | OK | keep |
| #47 About meta | «… سابقه و روش کارم را اینجا نوشته‌ام.» | needs «پویا چوب» (A5 metadata rule) | «پویا، نجار و سازنده کابینت و کمد دیواری در تهران؛ درباره کار و کارگاه پویا چوب.» |
| #48 | «ساعت پاسخ‌گویی» | implies a call centre | «ساعت کاری» |
| #51 / #52 Contact meta | «تماس و سفارش» / «…برای سفارش…؛ هماهنگی بازدید…» | A5 | title «تماس»؛ description «تلفن، واتساپ، اینستاگرام و نشانی کارگاه پویا چوب در تهران.» |
| #54, #56, #60–#62, #72–#74 | contact lead, «عکس فضا را بفرستید»، free visit, written price, «سفارش کار مشابه»، ContactBand | A5 | remove |
| #58 | «برای دیدن کارگاه یا کاری که در حال ساخت است، قبلش هماهنگ کنید.» | fine Persian, but an invitation; owner never confirmed | keep only if the owner confirms; else drop |
| #64 works meta | «عکس نمونه‌کارهای …؛ ساخت کارگاه نجاری پویا چوب در تهران.» | OK | keep |
| #67 project meta title | `${project.title} \| ${category.title}` | A5 sets «{title} \| پویا چوب» | follow A5 |
| #69 | «دسته»، «محل اجرا»، «سال ساخت»، «متریال» | see 6a | «دسته · متریال · محل اجرا · سال» |
| #78 footer | `© {year} {businessName}` | year must be شمسی | «© ۱۴۰۵ پویا چوب» |
| #87 gallery aria | `عکس ${n} از ${title}، بزرگ‌نمایی` | reads like two labels glued | `دیدن عکس ${faNum(n)} از ${faNum(total)} در اندازه بزرگ` |
| #88 empty state | «هنوز عکسی از این دسته نگذاشته‌ام.» | it's works, not photos | «هنوز کاری در این دسته نگذاشته‌ام.» |
| Voice guide #8 | «تلفن بزنید» | fine, but A5 removes CTAs anyway | — |

### 6c. Seed titles and materials (data the owner can edit; flag, don't invent)

| Item | Current | Note / replacement |
|---|---|---|
| title | آشپزخانه یوشکل سفید و چوب | «آشپزخانه یو‌شکل سفید و چوب» (ZWNJ; Latin «U» would break the Lalezar H1). Slug unchanged. |
| title + alts | نظم‌دهنده چوبی داخل کشو / نظم‌دهنده بلوطی… / نظم‌دهنده گردویی… | «جاقاشقی چوبی داخل کشو» / «جاقاشقی بلوط داخل کشو» / «جاقاشقی گردو داخل کشو» |
| materials | ام‌دی‌اف ممبران / ام‌دی‌اف ممبران مشکی | «ممبران کرم» / «ممبران مشکی» (ممبران already means MDF). If the colour isn't certain, plain «ممبران». |
| materials | ام‌دی‌اف روکش‌دار (×2) | vague; ask the owner for the real colour/finish. Until then keep, it isn't wrong. |
| materials | یراق کشویی | not a trade term. If it means drawer runners → «ریل کشو»; ask the owner. |
| materials | قاب چوبی، نوار چوبی، دستگیره چوبی | these are parts, not materials, but readable; OK |
| materials | ام‌دی‌اف قاب‌دار | OK («درهای قاب‌دار» in prose) |
| summary | «…سه‌کشو با قاب چوبی و درهای سفید مات.» | already flagged in copy‑rewrite #23 → «نمای سفید مات» |
| description (kitchen_window) | «…خط چوبی باریک در پاخور و لبه‌ها…» | one term site‑wide: «قرنیز» → «…خط چوبی باریک در قرنیز و لبه‌ها…» |
| description (wardrobe_full) | «…قبل از ساخت، فهرست وسایل با کارفرما نهایی شد…» | passive + «کارفرما»: «…قبل از ساخت، فهرست وسایل را با صاحب‌خانه نهایی کردیم…» |
| descriptions in general | «اجرا شد»، «اجرا شده» in prose | prefer «ساختم»/«کار کردم»/«کار شده»؛ keep «اجرا» for the «محل اجرا» label only |

---

## 7. Sources (seen as search results in this session; pages themselves could not be opened from this network)

Portfolio pages and titles/spec lists:
- https://novincabinco.com/portfolio/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%85%D9%85%D8%A8%D8%B1%D8%A7%D9%86-%D8%B3%D9%81%DB%8C%D8%AF-%D8%B5%D8%AF%D9%81%DB%8C/
- https://novincabinco.com/portfolio/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%85%D9%85%D8%A8%D8%B1%D8%A7%D9%86-%D8%B5%D8%AF%D9%81%DB%8C-2/
- https://novincabinco.com/portfolio/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%85%D9%85%D8%A8%D8%B1%D8%A7%D9%86-%D8%B2%DB%8C%D8%AA%D9%88%D9%86%DB%8C/
- https://novincabinco.com/portfolio/%D9%86%D9%85%D9%88%D9%86%D9%87-%DA%A9%D8%A7%D8%B1-%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%85%D9%85%D8%A8%D8%B1%D8%A7%D9%86-%DA%AF%D8%B1%D8%AF%D9%88%DB%8C%DB%8C-%D8%B1%D9%88%D8%B4%D9%86/
- https://novincabinco.com/portfolio/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%BE%D9%88%D9%84%DB%8C%D8%B4%DB%8C-%D8%B3%D9%81%DB%8C%D8%AF/
- https://novincabinco.com/portfolio/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%DA%86%D9%88%D8%A8%DB%8C-%D8%B1%D8%A7%D8%B4/
- https://novincabinco.com/portfolio/%DA%A9%D9%85%D8%AF-%D8%AF%DB%8C%D9%88%D8%A7%D8%B1%DB%8C-%DA%A9%D9%88%D8%AF%DA%A9/
- https://novincabinco.com/portfolio/%DA%A9%D9%85%D8%AF-%D8%AF%DB%8C%D9%88%D8%A7%D8%B1%DB%8C-%D8%AF%D8%B1%D8%A8-%D8%B1%DB%8C%D9%84%DB%8C-%DA%AF%D8%B1%D8%AF%D9%88%DB%8C%DB%8C/
- https://arshamdecor.com/wall-cupboard/railroad-wall-cupbourd/
- https://salamsakhteman.com/blog/%D9%85%D8%AF%D9%84-%D9%87%D8%A7%DB%8C-%DA%A9%D9%85%D8%AF-%D8%AF%DB%8C%D9%88%D8%A7%D8%B1%DB%8C/
- https://hoonamcivil.com/wardrobe/mdf-wardrobe/
- https://imginn.com/deco.ration_169/
- https://imginn.com/cabinets_dorsa/

Listings and self‑presentation:
- https://balad.ir/p/نجاری-سیروس_industrial-workshop-5Lk6ITSbK95JfL
- https://www.balad.ir/city-tehran/cat-cabinet-maker
- https://sanjagh.pro/order/تهران/طراحی-کابینت-آشپزخانه
- https://virgool.io/@hirodecoration/%D8%AA%D9%88%D9%84%DB%8C%D8%AF%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D8%AF%D8%B1-%D8%BA%D8%B1%D8%A8-%D8%AA%D9%87%D8%B1%D8%A7%D9%86-%D8%B4%D9%87%D8%B1%D8%A7%D9%86-%D8%B3%D8%B9%D8%A7%D8%AF%D8%AA-%D8%A2%D8%A8%D8%A7%D8%AF-%D8%B5%D8%A7%D8%AF%D9%82%DB%8C%D9%87-%D9%88-lvuhbmg6gmpq
- https://virgool.io/@m_87636756/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D8%B3%D8%A7%D8%B2-%D8%AF%D8%B1-%D8%A7%D9%86%D8%AF%DB%8C%D8%B4%D9%87-%D9%88-%D8%B4%D9%87%D8%B1%DB%8C%D8%A7%D8%B1-odtgdqpgiaxl

Materials, parts and hardware vocabulary:
- https://www.famcocorp.com/product/19302/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%85%D9%85%D8%A8%D8%B1%D8%A7%D9%86
- https://www.famcocorp.com/product/19295/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D8%B1%D9%88%DA%A9%D8%B4-%DA%86%D9%88%D8%A8
- https://famcocorp.com/product/19291/%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%BE%D9%84%DB%8C-%D8%A7%D9%88%D8%B1%D8%AA%D8%A7%D9%86
- https://www.famcocorp.com/product/19346/%DA%A9%D9%85%D8%AF-%D8%B1%DB%8C%D9%84%DB%8C
- https://www.famcocorp.com/product/19350/%DA%A9%D9%85%D8%AF-%D8%AF%DB%8C%D9%88%D8%A7%D8%B1%DB%8C-%D9%85%D8%AF%D8%B1%D9%86
- https://virgool.io/@hirodecoration/%D8%AA%D9%81%D8%A7%D9%88%D8%AA-%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%BE%D9%84%DB%8C-%D8%A7%D9%88%D8%B1%D8%AA%D8%A7%D9%86-%D8%A8%D8%A7-%D8%AF%DB%8C%DA%AF%D8%B1-%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%87%D8%A7-%D8%AF%D8%B1-%DA%86%DB%8C%D8%B3%D8%AA-ck94yf6qam9u
- https://virgool.io/@chubino/cabinet-hidden-handles-gm1hmdimmues
- https://virgool.io/@chubino/%DA%A9%D9%85%D8%AF-%D8%AF%DB%8C%D9%88%D8%A7%D8%B1%DB%8C-%D8%B1%DB%8C%D9%84%DB%8C-%DB%8C%D8%A7-%D9%82%D8%AF%DB%8C%D9%85%DB%8C-%DA%A9%D8%AF%D9%88%D9%85-%D8%A8%D9%87%D8%AA%D8%B1%D9%87-wd4oy8x4c1zs
- https://virgool.io/@chubino/%D9%88%D8%B1%D9%82-%D9%86%D8%A6%D9%88%D9%BE%D8%A7%D9%86-%D9%85%D9%84%D8%A7%D9%85%DB%8C%D9%86%D9%87-%DA%86%DB%8C%D8%B3%D8%AA-%D9%88-%DA%86%D9%87-%DA%A9%D8%A7%D8%B1%D8%A8%D8%B1%D8%AF-%D9%87%D8%A7%DB%8C%DB%8C-%D8%AF%D8%A7%D8%B1%D8%AF-fojkcgz9zv4k
- https://virgool.io/@raharadniya/%DA%86%D8%B7%D9%88%D8%B1-%D8%A8%D9%87%D8%AA%D8%B1%DB%8C%D9%86-%D8%AC%DA%A9-%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D8%B1%D8%A7-%D8%A7%D9%86%D8%AA%D8%AE%D8%A7%D8%A8-%DA%A9%D9%86%DB%8C%D9%85-%D9%86%DA%A9%D8%A7%D8%AA-%DA%A9%D9%84%DB%8C%D8%AF%DB%8C-%D8%A8%D8%B1%D8%A7%DB%8C-%D8%AE%D8%B1%DB%8C%D8%AF%DB%8C-%D9%87%D9%88%D8%B4%D9%85%D9%86%D8%AF%D8%A7%D9%86%D9%87-ox6vuuc3x2go
- https://www.technolife.com/product-145713/لولا-گازور-آرام-بند-تیوان-مدل-yp-70-2pcs-مجموعه-2-عددی
- https://emalls.ir/مشخصات_ریل-ساچمه-ای-مدل-50-سانتی~id~21774095
- https://torob.com/browse/4461/یراق-الات-کابینت-و-کمد/
- https://roozaneh.net/fashion-world/decoration/صفحه-کابینت-آشپزخانه/
- https://basalam.com/najaret/product/17641794
- https://virgool.io/@mohammadhz/%D9%85%DB%8C%D8%B2-%D8%AA%D9%84%D9%88%DB%8C%D8%B2%DB%8C%D9%88%D9%86-%D8%A8%D9%87%D8%AA%D8%B1%D9%87-%DB%8C%D8%A7-%D8%AA%DB%8C-%D9%88%DB%8C-%D9%88%D8%A7%D9%847-%D9%86%DA%A9%D8%AA%D9%87-%D8%B7%D9%84%D8%A7%DB%8C%DB%8C-kq1so60qk8wt
- https://virgool.io/@erfan.ashtari8/%D9%86%D8%AD%D9%88%D9%87-%DA%A9%D8%A7%D8%B1-%D9%88-%D8%B1%D9%88%D8%B4-%D9%86%DA%AF%D9%87%D8%AF%D8%A7%D8%B1%DB%8C-%D8%A7%D8%B2-%D8%AF%D8%B3%D8%AA%DA%AF%D8%A7%D9%87-%D9%84%D8%A8%D9%87-%DA%86%D8%B3%D8%A8%D8%A7%D9%86-lxbdxqlkv7lh

Pricing vocabulary (to recognise and avoid):
- https://www.rokna.net/%D8%A8%D8%AE%D8%B4-%D8%B1%DA%A9-%D9%BE%D9%84%D8%A7%D8%B3-10/1146016-%DA%86%DA%AF%D9%88%D9%86%D9%87-%DA%A9%D8%A7%D8%A8%DB%8C%D9%86%D8%AA-%D9%85%D9%86%D8%A7%D8%B3%D8%A8-%D8%B3%D8%A8%DA%A9-%D8%AE%D8%A7%D9%86%D9%87-%D8%AE%D9%88%D8%AF-%D8%B1%D8%A7-%D8%A8%D8%B1-%D8%A7%D8%B3%D8%A7%D8%B3-%D8%A8%D9%88%D8%AF%D8%AC%D9%87-%D8%AF%D8%B1-%D8%B3%D8%A7%D9%84-%D8%A7%D9%86%D8%AA%D8%AE%D8%A7%D8%A8-%DA%A9%D9%86%DB%8C%D9%85
- https://namnak.com/the-price-of-kitchen-cabinets.p106709
- https://namnak.com/built-in-wardrobe-price.p116129

Could not reach (network blocks this session): divar.ir, sheypoor.com, balad.ir pages, virgool.io pages, instagram.com, mehrnews.com. Divar/Sheypoor ad wording and real Instagram captions above are **[trade usage]**, not quotes.
