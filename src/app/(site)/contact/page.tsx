import type { Metadata } from "next";
import Byline from "@/components/site/Byline";
import ContactBlock from "@/components/site/ContactBlock";
import ContactFacts, { type ContactFact } from "@/components/site/ContactFacts";
import ContactLinks from "@/components/site/ContactLinks";
import { getContent } from "@/lib/content";
import { enNum, faNum, joinFa } from "@/lib/fa";

/** «الف، ب و ج» */
function listFa(items: (string | false | undefined | null)[]): string {
  const xs = items.filter(Boolean) as string[];
  if (xs.length < 2) return xs.join("");
  return `${xs.slice(0, -1).join("، ")} و ${xs[xs.length - 1]}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await getContent();
  const channels = listFa([
    s.phone?.trim() && "تلفن",
    s.whatsapp?.trim() && "واتساپ",
    s.instagram?.trim() && "اینستاگرام",
    s.address?.trim() && "نشانی کارگاه",
  ]);
  return {
    title: "تماس",
    // «تلفن، واتساپ، اینستاگرام و نشانی کارگاه پویا چوب.»
    description: channels ? `${channels} ${s.businessName}.` : `راه‌های تماس با ${s.businessName}.`,
  };
}

const digits = (v?: string) => enNum(v ?? "").replace(/\D/g, "").replace(/^(98|0)/, "");

export default async function ContactPage() {
  const { settings } = await getContent();
  const years = settings.experienceYears?.trim();

  // The WhatsApp number gets its own row only when it differs from the phone on the plaque.
  const facts: ContactFact[] = [
    ...(settings.whatsapp && digits(settings.whatsapp) !== digits(settings.phone)
      ? (["whatsapp"] as ContactFact[])
      : []),
    "hours",
    "serviceArea",
    "address",
  ];

  return (
    <div className="container-site pt-6 pb-16 lg:pt-12 lg:pb-24">
      <h1 className="type-h1">تماس</h1>
      <Byline
        name={settings.ownerName}
        line={joinFa(["نجار", years && `${faNum(years)} سال سابقه`], " · ")}
        portrait={settings.portrait}
        priority
        className="mt-5"
      />
      <div className="mt-6 grid gap-y-8 lg:mt-10 lg:grid-cols-2 lg:gap-x-16">
        <ContactBlock settings={settings} facts={false} className="lg:max-w-[32rem]" />
        <div className="min-w-0 lg:max-w-[32rem]">
          <ContactFacts settings={settings} facts={facts} />
          <ContactLinks links={settings.contactLinks} />
        </div>
      </div>
    </div>
  );
}
