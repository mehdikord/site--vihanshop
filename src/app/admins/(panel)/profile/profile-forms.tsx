"use client";

import * as React from "react";
import { KeyRound, Loader2, LogOut, Monitor, Save, Smartphone } from "lucide-react";
import { useAction } from "@/components/admin/controls";
import { Badge, Button, Card, CardHeader, Field, Input } from "@/components/admin/ui";
import { faDateTime, faRelative, toFa } from "@/lib/format";
import { changePasswordAction, revokeOtherSessionsAction, revokeSessionAction, updateProfileAction } from "./actions";

type Session = { id: number; current: boolean; ip: string; userAgent: string; lastActivityAt: string; createdAt: string };

/** A rough, human label for a user agent (never rendered as HTML). */
function deviceLabel(ua: string): { label: string; mobile: boolean } {
  const mobile = /Mobile|Android|iPhone|iPad/i.test(ua);
  const os = /Windows/i.test(ua) ? "Windows" : /Android/i.test(ua) ? "Android" : /iPhone|iPad|iOS/i.test(ua) ? "iOS" : /Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  const label = [browser, os].filter(Boolean).join(" روی ") || "دستگاه ناشناخته";
  return { label, mobile };
}

export function ProfileForms({ me, sessions }: { me: { name: string; phone: string }; sessions: Session[] }) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <div className="space-y-6">
        <NameForm initial={me.name} phone={me.phone} />
        <PasswordForm />
      </div>
      <SessionsCard sessions={sessions} />
    </div>
  );
}

function NameForm({ initial, phone }: { initial: string; phone: string }) {
  const [name, setName] = React.useState(initial);
  const { pending, errors, run } = useAction();
  return (
    <Card>
      <CardHeader tour="profile-account" title="اطلاعات حساب" />
      <form
        className="grid gap-4 p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => updateProfileAction({ name }));
        }}
      >
        <Field tour="profile-name" label="نام" required error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </Field>
        <Field tour="profile-phone" label="شماره موبایل" hint="برای تغییر، از بخش «مدیران» توسط مدیر دیگر">
          <Input dir="ltr" value={toFa(phone)} disabled />
        </Field>
        <div className="sm:col-span-2">
          <Button tour="profile-save" type="submit" disabled={pending || name.trim() === initial}>
            {pending ? <Loader2 className="animate-spin" /> : <Save />} ذخیره
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const [f, setF] = React.useState({ current: "", next: "", confirm: "" });
  const { pending, errors, run, clearError } = useAction();
  const set = (k: keyof typeof f, v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    clearError(k);
  };
  return (
    <Card>
      <CardHeader tour="profile-password" title="تغییر رمز عبور" description="پس از تغییر، از همه‌ی دستگاه‌های دیگر خارج می‌شوید." />
      <form
        className="space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => changePasswordAction(f), { onSuccess: () => setF({ current: "", next: "", confirm: "" }) });
        }}
      >
        <Field tour="profile-current" label="رمز فعلی" required error={errors.current}>
          <Input dir="ltr" type="password" value={f.current} onChange={(e) => set("current", e.target.value)} autoComplete="current-password" maxLength={200} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field tour="profile-next" label="رمز جدید" required error={errors.next} hint="حداقل ۸ کاراکتر">
            <Input dir="ltr" type="password" value={f.next} onChange={(e) => set("next", e.target.value)} autoComplete="new-password" maxLength={72} />
          </Field>
          <Field tour="profile-confirm" label="تکرار رمز جدید" required error={errors.confirm}>
            <Input dir="ltr" type="password" value={f.confirm} onChange={(e) => set("confirm", e.target.value)} autoComplete="new-password" maxLength={72} />
          </Field>
        </div>
        <Button tour="profile-change" type="submit" disabled={pending || !f.current || !f.next}>
          {pending ? <Loader2 className="animate-spin" /> : <KeyRound />} تغییر رمز
        </Button>
      </form>
    </Card>
  );
}

function SessionsCard({ sessions }: { sessions: Session[] }) {
  const action = useAction();
  const others = sessions.filter((s) => !s.current).length;
  return (
    <Card>
      <CardHeader
        tour="profile-sessions"
        title="دستگاه‌های واردشده"
        description={`${toFa(sessions.length)} نشست فعال`}
        actions={
          others > 0 && (
            <Button tour="profile-revoke-others" size="sm" variant="outline" disabled={action.pending} onClick={() => action.run(() => revokeOtherSessionsAction())}>
              <LogOut /> خروج از بقیه
            </Button>
          )
        }
      />
      <ul className="divide-y divide-border/60">
        {sessions.map((s, i) => {
          const d = deviceLabel(s.userAgent);
          const Icon = d.mobile ? Smartphone : Monitor;
          return (
            <li data-tour={i === 0 ? "profile-session" : undefined} key={s.id} className="flex items-center gap-3 px-5 py-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink/[0.05] text-ink/70">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  {d.label}
                  {s.current && <Badge tone="success">همین دستگاه</Badge>}
                </p>
                <p data-tour={i === 0 ? "profile-activity" : undefined} className="text-xs text-muted-foreground" title={`ورود: ${faDateTime(s.createdAt)}`}>
                  {s.ip && <span dir="ltr">{s.ip} · </span>}
                  آخرین فعالیت {faRelative(s.lastActivityAt)}
                </p>
              </div>
              {!s.current && (
                <Button tour={i === 0 ? "profile-revoke" : undefined} size="icon-sm" variant="ghost" className="hover:text-destructive" aria-label="بستن این نشست" disabled={action.pending} onClick={() => action.run(() => revokeSessionAction(s.id))}>
                  <LogOut />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
