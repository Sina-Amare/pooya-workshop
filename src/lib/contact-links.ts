import { enNum, faNum, formatPhone, phoneHref } from "./fa";
import type { ContactKind, ContactLink } from "./types";

/*
 * Extra contacts the admin can add («راه‌های ارتباطی دیگر»), and the small
 * normalisers the settings screen uses for phone numbers and Instagram.
 * Shared by the admin (editing, preview), the settings API (sanitising) and
 * the public site (contact page + footer). Pure functions, safe on server and
 * client. Every href built here is tel:, mailto:, or http(s) only.
 */

export const CONTACT_KINDS: readonly ContactKind[] = [
  "phone",
  "telegram",
  "eitaa",
  "bale",
  "rubika",
  "email",
  "website",
  "map",
  "other",
];

export const MAX_CONTACT_LINKS = 10;

/** Persian names for the admin's «افزودن راه ارتباطی» list. */
export const CONTACT_KIND_NAMES: Record<ContactKind, string> = {
  phone: "شماره تلفن دیگر",
  telegram: "تلگرام",
  eitaa: "ایتا",
  bale: "بله",
  rubika: "روبیکا",
  email: "ایمیل",
  website: "وب‌سایت",
  map: "جای کارگاه روی نقشه (نشان، بلد یا گوگل‌مپ)",
  other: "سایر",
};

/** Short Persian row labels for the public site (contact page, footer). */
export const CONTACT_KIND_LABELS: Record<ContactKind, string> = {
  phone: "تلفن",
  telegram: "تلگرام",
  eitaa: "ایتا",
  bale: "بله",
  rubika: "روبیکا",
  email: "ایمیل",
  website: "وب‌سایت",
  map: "نقشه",
  other: "سایر",
};

/** Messenger web addresses: the profile URL is `${base}${handle}`. */
const MESSENGERS: Partial<Record<ContactKind, { base: string; hosts: string[] }>> = {
  telegram: { base: "https://t.me/", hosts: ["t.me", "telegram.me", "www.t.me"] },
  eitaa: { base: "https://eitaa.com/", hosts: ["eitaa.com", "www.eitaa.com"] },
  bale: { base: "https://ble.ir/", hosts: ["ble.ir", "www.ble.ir"] },
  rubika: { base: "https://rubika.ir/", hosts: ["rubika.ir", "www.rubika.ir"] },
};

const HANDLE = /^[A-Za-z][A-Za-z0-9_.]{2,63}$/;
const EMAIL = /^[^\s@<>"'()]+@[^\s@<>"'()]+\.[^\s@<>"'()]{2,}$/;

/** Unicode left-to-right isolate, so numbers and Latin text keep their order in Persian lines. */
const ltr = (text: string) => `\u2066${text}\u2069`;

/** Parse an absolute http(s) URL; anything else (javascript:, data:, relative…) is null. */
function httpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/** Digits only (Persian/Arabic digits become Latin), keeping a leading +. */
function phoneDigits(value: string): string {
  return enNum(value).replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
}

/**
 * Normalise a phone number typed any common way («0912 345 6789»,
 * «+98 912…», «۰۹۱۲…», «0098…», «912…») to the local form with Latin digits:
 * «09123456789». Numbers from other countries keep their «+code». Returns
 * the trimmed input unchanged when it does not look like a phone number.
 */
export function normalizePhone(value: string): string {
  const raw = value.trim();
  let d = phoneDigits(raw);
  if (d.startsWith("00")) d = `+${d.slice(2)}`;
  if (d.startsWith("+98")) d = `0${d.slice(3)}`;
  else if (/^98\d{10}$/.test(d)) d = `0${d.slice(2)}`;
  else if (/^9\d{9}$/.test(d)) d = `0${d}`;
  const count = d.replace("+", "").length;
  return count >= 7 && count <= 15 ? d : raw;
}

/** True when the value has the right number of digits for a phone number. */
export function isPhoneNumber(value: string): boolean {
  const d = normalizePhone(value).replace("+", "");
  return /^\d{10,13}$/.test(d);
}

/**
 * Bare Instagram username from whatever was typed: «@pooyachoob»,
 * «pooyachoob», «instagram.com/pooyachoob/», «https://www.instagram.com/pooyachoob?igsh=…».
 */
export function normalizeInstagram(value: string): string {
  return value
    .trim()
    .replace(/^(https?:\/\/)?(www\.|m\.)?instagram\.com\//i, "")
    .replace(/^@+/, "")
    .replace(/[/?#].*$/, "")
    .trim();
}

/** Profile URL for a bare Instagram username, or null when empty or malformed. */
export function instagramProfileUrl(value: string): string | null {
  const handle = normalizeInstagram(value);
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? `https://instagram.com/${handle}` : null;
}

/** Messenger value → bare handle (when it is one) or a full URL on that messenger's site. */
function messengerTarget(kind: ContactKind, value: string): { handle?: string; url?: string } | null {
  const m = MESSENGERS[kind];
  if (!m) return null;
  let v = value.trim();
  // «t.me/name» without a scheme
  if (m.hosts.some((h) => v.toLowerCase().startsWith(`${h}/`))) v = `https://${v}`;
  const url = httpUrl(v);
  if (url) {
    if (!m.hosts.includes(url.hostname.toLowerCase()) || url.pathname.length < 2) return null;
    const path = url.pathname.replace(/^\/+|\/+$/g, "");
    if (HANDLE.test(path)) return { handle: path };
    url.protocol = "https:";
    return { url: url.toString() };
  }
  const handle = v.replace(/^@+/, "");
  return HANDLE.test(handle) ? { handle } : null;
}

/**
 * Clean up a value as the admin typed it, per kind (used before saving):
 * phone numbers to «09…», messenger profile links to the bare handle,
 * a bare domain to https://…, everything trimmed.
 */
export function normalizeContactValue(kind: ContactKind, value: string): string {
  const v = value.trim();
  if (!v) return v;
  switch (kind) {
    case "phone":
      return normalizePhone(v);
    case "telegram":
    case "eitaa":
    case "bale":
    case "rubika": {
      const t = messengerTarget(kind, v);
      return t?.handle ?? t?.url ?? v;
    }
    case "email":
      return v.replace(/^mailto:/i, "");
    case "website":
    case "map":
    case "other":
      // «pooyachoob.ir» or «nshn.ir/abc» → https://…
      if (!/^[a-z]+:/i.test(v) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) return `https://${v}`;
      return v;
  }
}

/**
 * Safe href for a contact link, or null when the value cannot be linked
 * (then show `contactDisplay` as plain text, or skip it). Only tel:, mailto:
 * and http(s) links are ever returned.
 */
export function contactHref(link: Pick<ContactLink, "kind" | "value">): string | null {
  const value = normalizeContactValue(link.kind, link.value ?? "");
  if (!value) return null;
  switch (link.kind) {
    case "phone":
      return isPhoneNumber(value) ? `tel:${phoneHref(value)}` : null;
    case "telegram":
    case "eitaa":
    case "bale":
    case "rubika": {
      const t = messengerTarget(link.kind, value);
      if (!t) return null;
      return t.handle ? `${MESSENGERS[link.kind]!.base}${t.handle}` : (t.url ?? null);
    }
    case "email":
      return EMAIL.test(value) ? `mailto:${value}` : null;
    case "website":
    case "map":
    case "other": {
      const url = httpUrl(value);
      return url ? url.toString() : null;
    }
  }
}

/**
 * Visible text for a contact link: phone numbers grouped in Persian digits,
 * «@handle» for messengers, the bare address for e-mail and websites,
 * «دیدن روی نقشه» for map links. Numbers and Latin text come wrapped in a
 * Unicode left-to-right isolate, so they read correctly inside Persian text.
 */
export function contactDisplay(link: Pick<ContactLink, "kind" | "value">): string {
  const value = normalizeContactValue(link.kind, link.value ?? "");
  switch (link.kind) {
    case "phone":
      return ltr(isPhoneNumber(value) ? formatPhone(value) : faNum(value));
    case "telegram":
    case "eitaa":
    case "bale":
    case "rubika": {
      const t = messengerTarget(link.kind, value);
      if (t?.handle) return ltr(`@${t.handle}`);
      if (t?.url) {
        const url = new URL(t.url);
        return ltr(`${url.hostname}${url.pathname}`.replace(/\/$/, ""));
      }
      return value;
    }
    case "email":
      return ltr(value);
    case "map":
      return httpUrl(value) ? "دیدن روی نقشه" : value;
    case "website":
    case "other": {
      const url = httpUrl(value);
      if (!url) return value;
      const text = `${url.hostname.replace(/^www\./, "")}${url.pathname}`.replace(/\/$/, "");
      return ltr(text.length > 40 ? `${text.slice(0, 39)}…` : text);
    }
  }
}

/** Row label: the admin's own label for «سایر», otherwise the short kind name. */
export function contactLabel(link: Pick<ContactLink, "kind" | "label">): string {
  return (link.kind === "other" && link.label?.trim()) || CONTACT_KIND_LABELS[link.kind];
}

/** "ltr" when the visible text is a number, handle, address or URL. */
export function contactDir(link: Pick<ContactLink, "kind" | "value">): "ltr" | "rtl" {
  if (link.kind === "map") return "rtl";
  if (link.kind === "other") return httpUrl(normalizeContactValue("other", link.value ?? "")) ? "ltr" : "rtl";
  return "ltr";
}

/**
 * Server-side clean-up of `contactLinks` sent by the admin: unknown kinds and
 * empty values dropped, lengths capped, values normalised, at most 10, ids
 * kept when sane. Links that cannot be made safe are dropped, except kind
 * "other", which may stay as plain text (it never gets an href then).
 */
export function sanitizeContactLinks(input: unknown): ContactLink[] {
  if (!Array.isArray(input)) return [];
  const out: ContactLink[] = [];
  const seen = new Set<string>();
  for (const raw of input) {
    if (out.length >= MAX_CONTACT_LINKS) break;
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const kind = r.kind as ContactKind;
    if (!CONTACT_KINDS.includes(kind)) continue;
    const rawValue = typeof r.value === "string" ? r.value.slice(0, 300) : "";
    const value = normalizeContactValue(kind, rawValue).slice(0, 300);
    if (!value) continue;
    // Never keep a script/data URL, even as plain text.
    if (/^\s*(javascript|data|vbscript|file):/i.test(value)) continue;
    if (kind !== "other" && !contactHref({ kind, value })) continue;
    const label =
      kind === "other" && typeof r.label === "string" ? r.label.trim().slice(0, 40) : "";
    let id = typeof r.id === "string" && /^[\w-]{1,40}$/.test(r.id) ? r.id : "";
    if (!id || seen.has(id)) id = `cl_${Math.random().toString(36).slice(2, 10)}`;
    seen.add(id);
    out.push({ id, kind, value, ...(label ? { label } : {}) });
  }
  return out;
}
