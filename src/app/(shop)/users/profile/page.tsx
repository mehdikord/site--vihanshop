import type { Metadata } from "next";
import { MonitorSmartphone, UserRound } from "lucide-react";
import { ProfileForm } from "@/components/account/profile-form";
import { SessionsList } from "@/components/account/sessions-list";
import { PageTitle, Panel, PanelHeader } from "@/components/account/ui";
import { dateToJalali } from "@/lib/jalali";
import { getProfile, getSessions } from "@/lib/server/account";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "اطلاعات حساب و امنیت" };
// per-customer page (session + live data)
export const instant = false;

export default async function ProfilePage() {
  const user = await requireUser("/users/profile");
  const { profile, sessions, now, thisYear } = await load(user.id, user.sessionId);

  return (
    <>
      <PageTitle title="اطلاعات حساب و امنیت" description="نام شما روی فاکتورها و برچسب ارسال سفارش‌ها چاپ می‌شود." />
      <div className="space-y-6">
        <Panel className="md:p-7">
          <PanelHeader title="اطلاعات شخصی" icon={UserRound} />
          <ProfileForm profile={profile} thisYear={thisYear} />
        </Panel>

        <Panel className="md:p-7">
          <PanelHeader title="دستگاه‌های واردشده" icon={MonitorSmartphone} />
          <p className="-mt-2 mb-2 text-sm leading-7 text-muted-foreground">اگر دستگاهی را نمی‌شناسید، آن را از حساب خود خارج کنید.</p>
          <SessionsList sessions={sessions} now={now} />
        </Panel>
      </div>
    </>
  );
}

async function load(userId: number, sessionId: number) {
  const [profile, sessions] = await Promise.all([getProfile(userId), getSessions(userId, sessionId)]);
  const now = Date.now();
  return { profile, sessions, now, thisYear: dateToJalali(new Date(now)).jy };
}
