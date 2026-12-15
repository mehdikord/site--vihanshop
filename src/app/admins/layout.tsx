import type { Metadata } from "next";

// the admin panel is per-request (session + live data): navigations may block on the server
export const instant = false;

export const metadata: Metadata = {
  title: { default: "پنل مدیریت", template: "%s | پنل مدیریت ویهان" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admins">) {
  return <div className="min-h-svh bg-[#f6f2ec] text-ink">{children}</div>;
}
