import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/server/auth";
import { getSettings } from "@/lib/server/settings";
import { SettingsForms } from "./settings-forms";

export const metadata: Metadata = { title: "تنظیمات" };
// per-request admin page (session + live data)
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <PageHeader tour="settings" title="تنظیمات" description="اطلاعات فروشگاه، راه‌های تماس، شبکه‌های اجتماعی و قوانین سبد خرید." />
      <SettingsForms initial={settings} />
    </>
  );
}
