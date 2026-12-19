import { PhoneIcon } from "@/components/icons";
import { formatPhone, telHref } from "@/lib/fa";

interface Props {
  phone: string;
  /** "lg": 72px tall (84px from 1024px), 30/36px digits. "sm": 48px tall, 22px digits. */
  size?: "lg" | "sm";
  /** Label at the start of the plate. Default «تلفن». */
  label?: string;
  className?: string;
}

/**
 * The phone number as a Tehran blue enamel house plaque: a tel: link with a
 * white ring inset from the edge. The site's visual signature; reads the same
 * on wall and on ink backgrounds. Width follows the content; add `w-full`
 * (or a max-width) through className to stretch it.
 */
export default function PhonePlaque({ phone, size = "lg", label = "تلفن", className }: Props) {
  const lg = size === "lg";
  return (
    <a
      href={telHref(phone)}
      data-plaque=""
      className={`plaque-plate plaque-link flex items-center justify-between ${
        lg
          ? "min-h-[72px] gap-5 px-[22px] py-3 lg:min-h-[84px]"
          : "min-h-12 gap-4 px-4 py-1.5 [--ring-at:4px] [--ring-w:1.5px]"
      } ${className ?? ""}`}
    >
      <span className={`flex items-center gap-2 font-semibold ${lg ? "text-[0.9375rem]" : "text-sm"}`}>
        <PhoneIcon size={lg ? 18 : 16} />
        {label}
      </span>
      <span
        dir="ltr"
        className={`sign whitespace-nowrap leading-none [unicode-bidi:isolate] ${
          lg ? "text-[30px] lg:text-[36px]" : "text-[22px]"
        }`}
      >
        {formatPhone(phone)}
      </span>
    </a>
  );
}
