export interface ImageRef {
  src: string;
  width: number;
  height: number;
  alt?: string;
  blurDataURL?: string;
  /**
   * The most important spot of the photo, chosen in the admin («تنظیم کادر»):
   * percentages from the left and from the top (0–100). When a frame crops
   * the photo (object-fit: cover), this spot stays in view. Missing = centre.
   * Read it with focusPosition() from src/lib/image-focus.ts.
   */
  focus?: { x: number; y: number };
}

export interface Category {
  id: string;
  title: string;
  slug: string;
  description?: string;
  cover?: ImageRef;
  order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  summary?: string;
  description?: string;
  materials?: string[];
  location?: string;
  year?: string;
  featured: boolean;
  order: number;
  createdAt: string;
  images: ImageRef[];
}

/** Kinds of extra contact the admin can add (see src/lib/contact-links.ts). */
export type ContactKind =
  | "phone"
  | "telegram"
  | "eitaa"
  | "bale"
  | "rubika"
  | "email"
  | "website"
  | "map"
  | "other";

/** An extra way to reach Pooya, added by the admin (max 10). */
export interface ContactLink {
  id: string;
  kind: ContactKind;
  /** Only used for kind "other" (e.g. «کارگاه دوم»). */
  label?: string;
  value: string;
}

export interface SiteSettings {
  businessName: string;
  ownerName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutIntro: string;
  aboutBody: string;
  /** null = deliberately cleared by the admin (survives JSON round-trip, unlike undefined). */
  portrait?: ImageRef | null;
  heroImage?: ImageRef | null;
  phone: string;
  whatsapp?: string;
  instagram?: string;
  address?: string;
  serviceArea?: string;
  hours?: string;
  experienceYears?: string;
  /** Extra contacts added in the admin; shown after the main facts. */
  contactLinks?: ContactLink[];
}

export interface SiteContent {
  settings: SiteSettings;
  categories: Category[];
  projects: Project[];
  updatedAt: string;
}

/** Content plus a flag describing where it came from. */
export type ContentSource = "seed" | "local" | "blob";

export interface LoadedContent extends SiteContent {
  source: ContentSource;
}
