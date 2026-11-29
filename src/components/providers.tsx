"use client";

import { useEffect } from "react";
import { Direction } from "radix-ui";
import { TooltipProvider } from "@/components/ui/tooltip";
import { rehydrateStores } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    rehydrateStores();
  }, []);

  return (
    <Direction.DirectionProvider dir="rtl">
      <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
    </Direction.DirectionProvider>
  );
}
