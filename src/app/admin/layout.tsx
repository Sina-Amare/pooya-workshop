import type { Viewport } from "next";

/** The admin stays light (paper), so the browser chrome does too. */
export const viewport: Viewport = {
  themeColor: "#f5f3ef",
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
