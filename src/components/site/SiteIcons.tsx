import type { SVGProps } from "react";

/*
 * Site icons (spec §5.12): 24px viewBox, 1.4px stroke, round caps and joins,
 * currentColor, aria-hidden. Size them with CSS (the parent's `& svg` rule, or
 * className "size-5") or the `size` prop (default 20).
 * Forward = pointing LEFT (RTL reading direction); back = pointing right.
 * (src/components/icons.tsx is the admin's / v2 set; do not use it on the site.)
 */

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function Icon({ size = 20, className, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className ?? ""}`}
      {...props}
    />
  );
}

/** Forward arrow «←» (points left in RTL): «همه ۲۳ کار ←», «کار بعدی ←», menu rows. */
export function ArrowForwardIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Icon>
  );
}

/** Back arrow «→» (points right in RTL): «→ کار قبلی». */
export function ArrowBackIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icon>
  );
}

/** × for «بستن». */
export function CloseIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

/** Share: an up-arrow out of a tray (ShareButton). */
export function ShareIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 13v7h14v-7" />
    </Icon>
  );
}

/** Four corners: the lightbox «بزرگ‌نمایی» affordance on work photos. */
export function ExpandIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Icon>
  );
}

/** Magnifier for «جستجو» (the header search and the works search field). */
export function SearchIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
    </Icon>
  );
}
