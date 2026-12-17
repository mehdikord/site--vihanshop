"use client";

import { useEffect, useState } from "react";
import { pad2 } from "@/lib/format";

export function Countdown({ deadline }: { deadline: string }) {
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => {
    const end = Date.parse(deadline);
    const tick = () => {
      const remaining = Math.ceil((end - Date.now()) / 1000);
      setSeconds(remaining);
      if (remaining <= 0) window.clearInterval(id);
    };
    const id = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(id);
  }, [deadline]);

  if (!seconds || seconds < 0) return null;
  const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return (
    <span dir="ltr" className="rounded-lg bg-ink px-3 py-1.5 text-sm font-bold text-white tabular-nums" role="timer" aria-label="زمان باقی‌مانده تا پایان تخفیف">
      {parts.map(pad2).join(" : ")}
    </span>
  );
}
