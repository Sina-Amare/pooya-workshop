"use client";

import { useEffect, useState } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/admin/icons";
import { Button, Field, TextInput } from "@/components/admin/ui";
import {
  CONTACT_KINDS,
  CONTACT_KIND_NAMES,
  MAX_CONTACT_LINKS,
  contactDisplay,
  contactHref,
} from "@/lib/contact-links";
import { faNum } from "@/lib/fa";
import type { ContactKind, ContactLink } from "@/lib/types";

/** What to ask for, per kind: field label, helper with an example, keyboard. */
const FIELD: Record<
  ContactKind,
  { label: string; hint: string; inputMode?: "tel" | "email" | "url" | "text"; ltr: boolean }
> = {
  phone: {
    label: "شماره",
    hint: "مثلاً: ۰۲۱۸۸۷۷۶۶۵۵ یا ۰۹۱۲۳۴۵۶۷۸۹",
    inputMode: "tel",
    ltr: true,
  },
  telegram: {
    label: "آیدی تلگرام",
    hint: "بدون @؛ مثلاً pooyachoob. لینک صفحه را هم می‌شود گذاشت.",
    ltr: true,
  },
  eitaa: {
    label: "آیدی ایتا",
    hint: "بدون @؛ مثلاً pooyachoob. لینک صفحه را هم می‌شود گذاشت.",
    ltr: true,
  },
  bale: {
    label: "آیدی بله",
    hint: "بدون @؛ مثلاً pooyachoob. لینک صفحه را هم می‌شود گذاشت.",
    ltr: true,
  },
  rubika: {
    label: "آیدی روبیکا",
    hint: "بدون @؛ مثلاً pooyachoob. لینک صفحه را هم می‌شود گذاشت.",
    ltr: true,
  },
  email: {
    label: "نشانی ایمیل",
    hint: "مثلاً: pooya@example.com",
    inputMode: "email",
    ltr: true,
  },
  website: {
    label: "نشانی وب‌سایت",
    hint: "مثلاً: pooyachoob.ir",
    inputMode: "url",
    ltr: true,
  },
  map: {
    label: "لینک نقشه",
    hint: "در نشان، بلد یا گوگل‌مپ روی «اشتراک‌گذاری» بزنید، لینک را کپی کنید و اینجا بگذارید.",
    inputMode: "url",
    ltr: true,
  },
  other: {
    label: "لینک یا نوشته",
    hint: "یک لینک (مثلاً https://…) یا یک نوشته‌ی کوتاه.",
    ltr: false,
  },
};

const INVALID: Record<ContactKind, string> = {
  phone: "شماره درست نیست؛ مثل ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.",
  telegram: "آیدی درست نیست؛ فقط حروف انگلیسی، عدد و _ بنویسید، مثلاً pooyachoob.",
  eitaa: "آیدی درست نیست؛ فقط حروف انگلیسی، عدد و _ بنویسید، مثلاً pooyachoob.",
  bale: "آیدی درست نیست؛ فقط حروف انگلیسی، عدد و _ بنویسید، مثلاً pooyachoob.",
  rubika: "آیدی درست نیست؛ فقط حروف انگلیسی، عدد و _ بنویسید، مثلاً pooyachoob.",
  email: "ایمیل درست نیست؛ مثل pooya@example.com بنویسید.",
  website: "نشانی درست نیست؛ مثل pooyachoob.ir بنویسید.",
  map: "لینک درست نیست؛ لینک را از نشان، بلد یا گوگل‌مپ کپی کنید.",
  other: "",
};

/** Problem with one link, in plain words, or "" when it can be saved. */
export function contactLinkError(link: ContactLink): string {
  if (!link.value.trim()) return "این را پر کنید، یا اگر لازم نیست، حذفش کنید.";
  if (link.kind !== "other" && !contactHref(link)) return INVALID[link.kind];
  return "";
}

function newId() {
  return `cl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

const iconBtn =
  "grid size-9 shrink-0 place-items-center rounded-[3px] border border-line bg-surface text-espresso transition-colors hover:border-copper hover:text-copper disabled:opacity-35";

export default function ContactLinksEditor({
  links,
  onChange,
  errors,
}: {
  links: ContactLink[];
  onChange: (links: ContactLink[]) => void;
  errors: Record<string, string>;
}) {
  const [picking, setPicking] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusId) return;
    const el = document.getElementById(`contact-value-${focusId}`);
    el?.focus();
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    setFocusId(null);
  }, [focusId]);

  function update(id: string, patch: Partial<ContactLink>) {
    onChange(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function add(kind: ContactKind) {
    const id = newId();
    onChange([...links, { id, kind, value: "" }]);
    setPicking(false);
    setFocusId(id);
  }

  const full = links.length >= MAX_CONTACT_LINKS;

  return (
    <div>
      {links.length > 0 && (
        <ol className="mb-4 space-y-3">
          {links.map((link, i) => {
            const field = FIELD[link.kind];
            const href = contactHref(link);
            // «جای کارگاه روی نقشه (نشان، بلد یا گوگل‌مپ)» → «جای کارگاه روی نقشه» as a title.
            const name = CONTACT_KIND_NAMES[link.kind].replace(/\s*\(.*\)$/, "");
            return (
              <li key={link.id} className="rounded-2xl bg-cream/75 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-espresso">
                    {faNum(i + 1)}. {name}
                  </p>
                  <div className="flex shrink-0 gap-1.5">
                    {links.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => move(i, -1)}
                          disabled={i === 0}
                          className={iconBtn}
                          aria-label={`${name}: بالاتر`}
                          title="بالاتر"
                        >
                          <ChevronUpIcon size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(i, 1)}
                          disabled={i === links.length - 1}
                          className={iconBtn}
                          aria-label={`${name}: پایین‌تر`}
                          title="پایین‌تر"
                        >
                          <ChevronDownIcon size={20} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onChange(links.filter((l) => l.id !== link.id))}
                      className={`${iconBtn} text-[#a3271b] hover:bg-[#a3271b]/12 hover:text-[#a3271b]`}
                      aria-label={`حذف ${name}`}
                      title="حذف"
                    >
                      <TrashIcon size={19} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-5">
                  {link.kind === "other" && (
                    <Field label="اسم" optional hint="روی سایت کنار آن نوشته می‌شود، مثلاً: کارگاه دوم">
                      <TextInput
                        value={link.label ?? ""}
                        onChange={(e) => update(link.id, { label: e.target.value })}
                        maxLength={40}
                      />
                    </Field>
                  )}
                  <Field label={field.label} required hint={field.hint} error={errors[link.id]}>
                    <TextInput
                      id={`contact-value-${link.id}`}
                      value={link.value}
                      onChange={(e) => update(link.id, { value: e.target.value })}
                      inputMode={field.inputMode}
                      dir={field.ltr ? "ltr" : undefined}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={300}
                      className={field.ltr ? "text-end" : ""}
                    />
                  </Field>
                  {link.value.trim() && !errors[link.id] && (
                    <p className="text-sm leading-6 text-muted">
                      {href ? (
                        <>
                          روی سایت:{" "}
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center font-semibold text-copper underline underline-offset-4"
                          >
                            {contactDisplay(link)}
                          </a>
                        </>
                      ) : link.kind === "other" ? (
                        "روی سایت به‌صورت نوشته می‌آید."
                      ) : null}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {picking ? (
        <div className="rounded-2xl bg-cream p-4">
          <p className="text-base font-medium text-espresso">کدام را می‌خواهید اضافه کنید؟</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {CONTACT_KINDS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => add(kind)}
                className={`flex min-h-12 items-center rounded-xl bg-surface px-4 py-2 text-start text-sm font-medium text-espresso shadow-card transition-colors hover:bg-espresso-2 hover:text-surface ${
                  kind === "phone" || kind === "map" || kind === "other" ? "col-span-2" : ""
                }`}
              >
                {CONTACT_KIND_NAMES[kind]}
              </button>
            ))}
          </div>
          <Button variant="ghost" onClick={() => setPicking(false)} className="mt-2">
            انصراف
          </Button>
        </div>
      ) : full ? (
        <p className="text-sm leading-6 text-muted">
          بیشتر از {faNum(MAX_CONTACT_LINKS)} راه ارتباطی نمی‌شود گذاشت. برای گذاشتن راه جدید، اول
          یکی را حذف کنید.
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] border border-line-strong font-display text-sm font-medium text-espresso transition-colors hover:border-copper hover:text-copper"
        >
          <PlusIcon size={18} className="text-muted" />
          افزودن راه ارتباطی
        </button>
      )}
    </div>
  );
}
