"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ContactLinksEditor, { contactLinkError } from "@/components/admin/ContactLinksEditor";
import ImageUploader from "@/components/admin/ImageUploader";
import { useToast } from "@/components/admin/Toast";
import {
  Button,
  Field,
  FieldMark,
  PageHeader,
  Section,
  StickyActions,
  TextArea,
  TextInput,
  useUnsavedWarning,
} from "@/components/admin/ui";
import { apiFetch } from "@/lib/client/api";
import {
  instagramProfileUrl,
  isPhoneNumber,
  normalizeInstagram,
  normalizePhone,
} from "@/lib/contact-links";
import { formatPhone } from "@/lib/fa";
import type { SiteSettings } from "@/lib/types";

type ErrorKey = "phone" | "whatsapp" | "instagram" | "ownerName" | "businessName";
const ERROR_ORDER: ErrorKey[] = ["phone", "whatsapp", "instagram", "ownerName", "businessName"];

const PHONE_ERROR = "شماره درست نیست؛ مثل ۰۹۱۲۳۴۵۶۷۸۹ بنویسید.";

const SECTIONS = [
  { id: "s-contact", label: "تماس" },
  { id: "s-more", label: "راه‌های دیگر" },
  { id: "s-about", label: "معرفی" },
  { id: "s-photos", label: "عکس‌ها" },
  { id: "s-site", label: "اسم سایت" },
];

/** «روی سایت: …» line under a field, showing what visitors will see. */
function Preview({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 text-sm leading-6 text-muted">{children}</p>;
}

const isolate = "[unicode-bidi:isolate]";

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const toast = useToast();
  const initial = { ...settings, contactLinks: settings.contactLinks ?? [] };
  const [form, setForm] = useState<SiteSettings>(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const [busy, setBusy] = useState(false);
  const [portraitBusy, setPortraitBusy] = useState(false);
  const [heroBusy, setHeroBusy] = useState(false);
  const uploading = portraitBusy || heroBusy;
  const [errors, setErrors] = useState<Partial<Record<ErrorKey, string>>>({});
  const [linkErrors, setLinkErrors] = useState<Record<string, string>>({});

  const dirty = JSON.stringify(form) !== baseline;
  useUnsavedWarning(dirty || uploading);

  const owner = form.ownerName.trim() || "پویا";
  const links = form.contactLinks ?? [];

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (uploading) {
      toast("چند لحظه صبر کنید تا فرستادن عکس تمام شود، بعد ذخیره کنید.", "error");
      return;
    }
    const next: Partial<Record<ErrorKey, string>> = {};
    if (!form.phone.trim()) next.phone = "شماره تلفن را بنویسید.";
    else if (!isPhoneNumber(form.phone)) next.phone = PHONE_ERROR;
    if (form.whatsapp?.trim() && !isPhoneNumber(form.whatsapp)) next.whatsapp = PHONE_ERROR;
    if (form.instagram?.trim() && !instagramProfileUrl(form.instagram)) {
      next.instagram = "آیدی درست نیست؛ فقط حروف انگلیسی، عدد، نقطه و _ بنویسید، مثلاً pooyachoob.";
    }
    if (!form.ownerName.trim()) next.ownerName = "اسم را بنویسید.";
    if (!form.businessName.trim()) next.businessName = "اسم سایت را بنویسید.";
    const nextLinkErrors: Record<string, string> = {};
    for (const link of links) {
      const problem = contactLinkError(link);
      if (problem) nextLinkErrors[link.id] = problem;
    }
    setErrors(next);
    setLinkErrors(nextLinkErrors);

    const first = ERROR_ORDER.find((k) => next[k]);
    const firstLink = links.find((l) => nextLinkErrors[l.id]);
    const target = first
      ? `settings-${first}`
      : firstLink
        ? `contact-value-${firstLink.id}`
        : null;
    if (target) {
      const el = document.getElementById(target);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      toast("چند جا را باید درست کنید؛ توضیحش زیر هر کدام آمده.", "error");
      return;
    }

    setBusy(true);
    try {
      const saved = await apiFetch<SiteSettings>("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({
          ...form,
          phone: normalizePhone(form.phone),
          whatsapp: form.whatsapp?.trim() ? normalizePhone(form.whatsapp) : "",
          instagram: normalizeInstagram(form.instagram ?? ""),
          contactLinks: links,
          portrait: form.portrait ?? null,
          heroImage: form.heroImage ?? null,
        }),
      });
      const merged = { ...form, ...saved, contactLinks: saved.contactLinks ?? [] };
      setForm(merged);
      setBaseline(JSON.stringify(merged));
      toast("ذخیره شد و روی سایت رفت.");
      router.refresh();
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : "ذخیره نشد. ببینید اینترنت وصل است و دوباره امتحان کنید.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  const phoneOk = isPhoneNumber(form.phone);
  const whatsappOk = Boolean(form.whatsapp?.trim()) && isPhoneNumber(form.whatsapp ?? "");
  const instagramUrl = form.instagram?.trim() ? instagramProfileUrl(form.instagram) : null;

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-2xl space-y-4">
      <PageHeader
        title="تماس و معرفی"
        lead="هر چه لازم است عوض کنید و پایین صفحه «ذخیره» را بزنید؛ همان لحظه روی سایت می‌رود."
      />

      <nav aria-label="بخش‌های این صفحه" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="flex min-h-11 shrink-0 items-center rounded-lg border border-line-strong bg-surface px-3.5 text-[0.9375rem] font-bold text-espresso hover:border-espresso"
          >
            {s.label}
          </a>
        ))}
      </nav>

      <div id="s-contact" className="scroll-mt-4">
        <Section title="اطلاعات تماس">
          <div className="space-y-7">
            <div>
              <Field
                label="شماره تلفن"
                required
                hint="همین شماره روی سایت نوشته می‌شود. مثلاً: ۰۹۱۲۳۴۵۶۷۸۹"
                error={errors.phone}
              >
                <TextInput
                  id="settings-phone"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  dir="ltr"
                  inputMode="tel"
                  autoComplete="tel"
                  className="text-end"
                />
              </Field>
              {phoneOk && !errors.phone && (
                <Preview>
                  روی سایت:{" "}
                  <span dir="ltr" className={`font-semibold text-espresso ${isolate}`}>
                    {formatPhone(normalizePhone(form.phone))}
                  </span>
                </Preview>
              )}
            </div>

            <div>
              <Field
                label="شماره واتساپ"
                optional
                hint="اگر خالی بماند، واتساپ روی سایت نشان داده نمی‌شود. مثلاً: ۰۹۱۲۳۴۵۶۷۸۹"
                error={errors.whatsapp}
              >
                <TextInput
                  id="settings-whatsapp"
                  value={form.whatsapp ?? ""}
                  onChange={(e) => set("whatsapp", e.target.value)}
                  dir="ltr"
                  inputMode="tel"
                  className="text-end"
                />
              </Field>
              {whatsappOk && !errors.whatsapp && (
                <Preview>
                  روی سایت:{" "}
                  <span dir="ltr" className={`font-semibold text-espresso ${isolate}`}>
                    {formatPhone(normalizePhone(form.whatsapp ?? ""))}
                  </span>
                </Preview>
              )}
            </div>

            <div>
              <Field
                label="آیدی اینستاگرام"
                optional
                hint="بدون @؛ مثلاً pooyachoob. لینک صفحه اینستاگرام را هم می‌شود گذاشت."
                error={errors.instagram}
              >
                <TextInput
                  id="settings-instagram"
                  value={form.instagram ?? ""}
                  onChange={(e) => set("instagram", e.target.value)}
                  dir="ltr"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="text-end"
                />
              </Field>
              {instagramUrl && !errors.instagram && (
                <Preview>
                  لینک روی سایت:{" "}
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className={`inline-flex min-h-11 items-center font-semibold text-copper underline underline-offset-4 ${isolate}`}
                  >
                    instagram.com/{normalizeInstagram(form.instagram ?? "")}
                  </a>
                </Preview>
              )}
            </div>

            <Field label="نشانی کارگاه" optional hint="کوتاه، مثلاً: تهران">
              <TextInput value={form.address ?? ""} onChange={(e) => set("address", e.target.value)} />
            </Field>
            <Field label="محدوده کار" optional hint="مثلاً: تهران و حومه">
              <TextInput
                value={form.serviceArea ?? ""}
                onChange={(e) => set("serviceArea", e.target.value)}
              />
            </Field>
            <Field label="ساعت کاری" optional hint="مثلاً: شنبه تا پنج‌شنبه، ۹ صبح تا ۶ عصر">
              <TextInput value={form.hours ?? ""} onChange={(e) => set("hours", e.target.value)} />
            </Field>
          </div>
        </Section>
      </div>

      <div id="s-more" className="scroll-mt-4">
        <Section
          title="راه‌های ارتباطی دیگر"
          description="مثلاً تلگرام، ایتا، ایمیل یا جای کارگاه روی نقشه. هر کدام را که اضافه کنید، در صفحه تماس و پایین همه صفحه‌های سایت می‌آید."
        >
          <ContactLinksEditor
            links={links}
            onChange={(next) => {
              set("contactLinks", next);
              setLinkErrors((prev) => {
                const kept: Record<string, string> = {};
                for (const l of next) {
                  const old = links.find((o) => o.id === l.id);
                  if (prev[l.id] && old && old.value === l.value) kept[l.id] = prev[l.id];
                }
                return kept;
              });
            }}
            errors={linkErrors}
          />
        </Section>
      </div>

      <div id="s-about" className="scroll-mt-4">
        <Section title={`درباره ${owner}`}>
          <div className="space-y-7">
            <Field
              label="اسم"
              required
              hint={`همان که کنار عکس ${owner} در سایت نوشته می‌شود. مثلاً: پویا`}
              error={errors.ownerName}
            >
              <TextInput
                id="settings-ownerName"
                value={form.ownerName}
                onChange={(e) => set("ownerName", e.target.value)}
              />
            </Field>
            <Field label="سال‌های سابقه" optional hint="فقط عدد، مثلاً ۱۵">
              <TextInput
                value={form.experienceYears ?? ""}
                onChange={(e) => set("experienceYears", e.target.value)}
                inputMode="numeric"
                className="max-w-32"
              />
            </Field>
            <Field
              label="معرفی کوتاه"
              hint={`یکی دو جمله از زبان ${owner}؛ در صفحه اول و «درباره‌ی من» می‌آید.`}
            >
              <TextArea
                rows={3}
                value={form.aboutIntro}
                onChange={(e) => set("aboutIntro", e.target.value)}
              />
            </Field>
            <Field
              label="متن «درباره‌ی من»"
              hint="چند بند کوتاه. برای بند تازه، یک خط خالی بگذارید."
            >
              <TextArea
                rows={9}
                value={form.aboutBody}
                onChange={(e) => set("aboutBody", e.target.value)}
              />
            </Field>
          </div>
        </Section>
      </div>

      <div id="s-photos" className="scroll-mt-4">
        <Section title="عکس‌ها">
          <div className="space-y-7">
            <div>
              <p className="text-base font-bold">
                عکس {owner}
                <FieldMark optional />
              </p>
              <p className="mb-2 mt-0.5 text-sm leading-6 text-muted">
                یک عکس عمودی از {owner}، بهتر است در کارگاه. در صفحه اول، «درباره‌ی من» و «تماس» دیده می‌شود.
              </p>
              <ImageUploader
                images={form.portrait ? [form.portrait] : []}
                onChange={(imgs) => set("portrait", imgs[0] ?? null)}
                onBusyChange={setPortraitBusy}
                multiple={false}
                name={`عکس ${owner}`}
                framingExample={`مثلاً صورت ${owner}`}
              />
            </div>
            <div>
              <p className="text-base font-bold">
                عکس کنار لینک سایت
                <FieldMark optional />
              </p>
              <p className="mb-2 mt-0.5 text-sm leading-6 text-muted">
                وقتی لینک سایت را در اینستاگرام، واتساپ یا تلگرام می‌فرستید، این عکس کنارش دیده می‌شود.
                بهتر است افقی باشد. اگر خالی بماند، عکس آماده سایت با پلاک آبی می‌آید.
              </p>
              <ImageUploader
                images={form.heroImage ? [form.heroImage] : []}
                onChange={(imgs) => set("heroImage", imgs[0] ?? null)}
                onBusyChange={setHeroBusy}
                multiple={false}
                name="عکس کنار لینک سایت"
                // Instagram, WhatsApp and Telegram crop this one themselves.
                framing={false}
              />
            </div>
          </div>
        </Section>
      </div>

      <div id="s-site" className="scroll-mt-4">
        <Section
          title="اسم سایت و صفحه اول"
          description="این‌ها کمتر عوض می‌شوند."
        >
          <div className="space-y-7">
            <Field
              label="اسم سایت"
              required
              hint="همان که بالای سایت نوشته می‌شود. مثلاً: کارگاه پویا"
              error={errors.businessName}
            >
              <TextInput
                id="settings-businessName"
                value={form.businessName}
                onChange={(e) => set("businessName", e.target.value)}
              />
            </Field>
            <Field
              label="یک خط زیر اسم سایت"
              hint="پایین همه صفحه‌ها زیر اسم سایت می‌آید و در جست‌وجوی گوگل هم دیده می‌شود. مثلاً: ساخت کابینت و کمد دیواری در تهران"
            >
              <TextInput value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
            </Field>
            <Field label="تیتر صفحه اول" hint="جمله بزرگ بالای صفحه اول.">
              <TextArea
                rows={2}
                value={form.heroTitle}
                onChange={(e) => set("heroTitle", e.target.value)}
              />
            </Field>
            <Field label="یک خط زیر تیتر" hint="زیر تیتر صفحه اول می‌آید.">
              <TextArea
                rows={3}
                value={form.heroSubtitle}
                onChange={(e) => set("heroSubtitle", e.target.value)}
              />
            </Field>
          </div>
        </Section>
      </div>

      <StickyActions>
        <Button type="submit" busy={busy} disabled={uploading} className="flex-1 text-lg">
          {uploading ? "چند لحظه صبر کنید…" : "ذخیره"}
        </Button>
      </StickyActions>
    </form>
  );
}
