import type { Viewport } from "next";

/** The admin stays light (paper), so the browser chrome does too. */
export const viewport: Viewport = {
  themeColor: "#f7f5f1",
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="admin-root">{children}</div>;
}
