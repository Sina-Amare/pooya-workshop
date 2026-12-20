import type { SiteSettings } from "./types";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert any latin digits in a string/number to Persian digits. */
export function faNum(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Convert Persian/Arabic digits to latin digits (for tel: links etc). */
export function enNum(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** Normalize a phone number to international form (+98…) for tel:/wa.me links. */
export function phoneHref(phone: string): string {
  const digits = enNum(phone).replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+98${digits.slice(1)}`;
  return `+98${digits}`;
}

/** Full `tel:` href for a phone number. */
export function telHref(phone: string): string {
  return `tel:${phoneHref(phone)}`;
}

/** wa.me link for a phone number. The chat opens with a plain «سلام». */
export function whatsappHref(phone: string, text = "سلام"): string {
  const number = phoneHref(phone).replace("+", "");
  return text
    ? `https://wa.me/${number}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${number}`;
}

/** Group phone digits for display: ۰۹۱۲ ۳۴۵ ۶۷۸۹ (Persian digits). Render it
 *  inside <span dir="ltr" className="[unicode-bidi:isolate]">. */
export function formatPhone(phone: string): string {
  const digits = enNum(phone).replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("09")) {
    return faNum(`${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`);
  }
  return faNum(phone);
}

/** Bare Instagram username from whatever the admin typed (@name, a URL…). */
function instagramUser(handle: string): string {
  return handle
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
}

/** Instagram profile URL. */
export function instagramUrl(handle: string): string {
  return `https://instagram.com/${instagramUser(handle)}`;
}

/** Instagram handle for display: «@pooyachoob» (Latin; render with dir="ltr"). */
export function instagramHandle(handle: string): string {
  return `@${instagramUser(handle)}`;
}

/** A work's position as a two-digit Persian index: faIndex(1) → «۰۱», faIndex(17) → «۱۷». */
export function faIndex(n: number): string {
  return faNum(String(n).padStart(2, "0"));
}

/** A count with its noun in Persian digits: faCount(24) → «۲۴ کار». */
export function faCount(n: number, noun = "کار"): string {
  return `${faNum(n)} ${noun}`;
}

/** Join non-empty items with the Persian comma: «ام‌دی‌اف مات، صفحه چوبی». */
export function joinFa(items: (string | undefined | null | false)[], sep = "، "): string {
  return items.filter(Boolean).join(sep);
}

/** Split a multi-paragraph field (blank-line separated) into paragraphs. */
export function paragraphs(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Current year in the Persian calendar, in Persian digits: «۱۴۰۵». */
export function jalaliYear(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
    year: "numeric",
  }).formatToParts(date);
  return faNum(parts.find((p) => p.type === "year")?.value ?? "");
}

/** Experience years for display: "10+" / "+10" → «بیش از ۱۰ سال», "15" → «۱۵ سال». */
export function formatExperience(raw: string): string {
  const t = enNum(raw).trim();
  if (!t) return "";
  if (/سال/.test(t)) return faNum(t);
  if (/^\+\s*\d+$|\d+\s*\+$/.test(t)) {
    return `بیش از ${faNum(t.replace(/[^\d]/g, ""))} سال`;
  }
  if (/^\d+$/.test(t)) return `${faNum(t)} سال`;
  return faNum(t);
}

/** Default meta description, built from owner-editable fields:
 *  «طراحی و ساخت کابینت و دکور چوبی در لشت‌نشا، گیلان. عکس و شرح نمونه‌کارهای کارگاه پویا.» */
export function siteDescription(settings: Pick<SiteSettings, "businessName" | "tagline">): string {
  const tagline = settings.tagline.trim().replace(/[.،؛]+$/, "");
  return tagline
    ? `${tagline}. عکس و شرح نمونه‌کارهای ${settings.businessName}.`
    : `عکس و شرح نمونه‌کارهای ${settings.businessName}.`;
}
