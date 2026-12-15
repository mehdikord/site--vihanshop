"use client";

import { useTransition } from "react";
import { Laptop, Loader2, LogOut, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { revokeOtherSessionsAction, revokeSessionAction } from "@/app/(shop)/users/actions";
import type { SessionRow } from "@/lib/server/account";
import { describeUserAgent } from "@/lib/user-agent";
import { faRelative, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";
import { buttonClass } from "./ui";

export function SessionsList({ sessions, now }: { sessions: SessionRow[]; now: number }) {
  const [pending, start] = useTransition();
  const others = sessions.filter((s) => !s.current).length;

  return (
    <>
      <ul className="divide-y divide-border/70">
        {sessions.map((s) => (
          <SessionItem key={s.id} session={s} now={now} />
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border pt-4">
        <LogoutButton className="h-11 gap-2 rounded-full px-4 text-sm" />
        {others > 0 && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await revokeOtherSessionsAction();
                if (res.ok) toast.success(res.message);
                else toast.error(res.message);
              })
            }
            className={cn(buttonClass.outline, "h-11")}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
            خروج از {toFa(others)} دستگاه دیگر
          </button>
        )}
      </div>
    </>
  );
}

function SessionItem({ session: s, now }: { session: SessionRow; now: number }) {
  const [pending, start] = useTransition();
  const device = describeUserAgent(s.userAgent);
  const Icon = device.mobile ? Smartphone : Laptop;
  return (
    <li className="flex items-center gap-3.5 py-3.5">
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", s.current ? "bg-coral text-white" : "bg-sand text-ink")}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-ink">
          <span dir="auto">{device.label}</span>
          {s.current && <span className="rounded-full bg-coral/10 px-2 py-0.5 text-[0.7rem] font-black text-coral">همین دستگاه</span>}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {s.current ? "فعال" : `آخرین فعالیت ${faRelative(s.lastActivityAt, now)}`}
          {s.ip && (
            <>
              {"، "}
              IP <span dir="ltr">{s.ip}</span>
            </>
          )}
        </p>
      </div>
      {!s.current && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await revokeSessionAction(s.id);
              if (res.ok) toast.success(res.message);
              else toast.error(res.message);
            })
          }
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-destructive transition hover:bg-destructive/10"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
          خروج
        </button>
      )}
    </li>
  );
}
