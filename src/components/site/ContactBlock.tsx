import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import ContactFacts from "@/components/site/ContactFacts";
import PhonePlaque from "@/components/site/PhonePlaque";
import { instagramHandle, instagramUrl, whatsappHref } from "@/lib/fa";
import type { SiteSettings } from "@/lib/types";

interface Props {
  settings: SiteSettings;
  /** "light" on the wall colour; "ink" inside a dark band (add `on-ink` + bg-ink on the band). */
  tone?: "light" | "ink";
  /** Show hours / service area / workshop rows under the buttons. Default true. */
  facts?: boolean;
  className?: string;
}

/**
 * Plain contact facts, no pitch: the phone plaque, WhatsApp and Instagram
 * buttons, then hours, service area and workshop location. Every part renders
 * only if its field is set.
 */
export default function ContactBlock({ settings, tone = "light", facts = true, className }: Props) {
  const ink = tone === "ink";
  const btn = `btn ${ink ? "btn-outline-light" : "btn-outline"} min-w-0`;
  const channels = [settings.whatsapp, settings.instagram].filter(Boolean).length;
  return (
    <div className={className}>
      {settings.phone && <PhonePlaque phone={settings.phone} className="w-full" />}
      {channels > 0 && (
        <div className={`mt-2 grid gap-2 ${channels === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {settings.whatsapp && (
            <a
              href={whatsappHref(settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={btn}
            >
              <WhatsAppIcon size={18} />
              واتساپ
            </a>
          )}
          {settings.instagram && (
            <a
              href={instagramUrl(settings.instagram)}
              target="_blank"
              rel="noopener noreferrer"
              className={btn}
              aria-label={`اینستاگرام ${instagramHandle(settings.instagram)}`}
            >
              <InstagramIcon size={18} />
              <span dir="ltr" className="truncate [unicode-bidi:isolate]">
                {instagramHandle(settings.instagram)}
              </span>
            </a>
          )}
        </div>
      )}
      {facts && (
        <ContactFacts
          settings={settings}
          facts={["hours", "serviceArea", "address"]}
          tone={tone}
          className="mt-6"
        />
      )}
    </div>
  );
}
