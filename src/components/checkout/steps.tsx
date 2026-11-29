import { Check, ClipboardList, CreditCard, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { label: "سبد خرید", icon: ShoppingBag },
  { label: "اطلاعات ارسال", icon: ClipboardList },
  { label: "فاکتور و پرداخت", icon: CreditCard },
];

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="mx-auto flex w-full max-w-2xl items-center" aria-label="مراحل خرید">
      {steps.map((s, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={s.label} className={cn("flex items-center", i < steps.length - 1 && "flex-1")} aria-current={active ? "step" : undefined}>
            <span className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "grid size-12 place-items-center rounded-full border-2 transition-all md:size-14",
                  done && "border-ink bg-ink text-white",
                  active && "scale-110 border-coral bg-coral text-white shadow-lg shadow-coral/35",
                  !done && !active && "border-ink/10 bg-milk text-muted-foreground",
                )}
              >
                {done ? <Check className="size-5" strokeWidth={3} /> : <s.icon className="size-5" />}
              </span>
              <span className={cn("whitespace-nowrap text-[0.7rem] font-bold md:text-sm", active ? "text-ink" : done ? "text-ink" : "text-muted-foreground")}>
                {s.label}
              </span>
            </span>
            {i < steps.length - 1 && (
              <span className="relative mx-2 mb-7 h-1 flex-1 overflow-hidden rounded-full bg-ink/10 md:mx-4">
                <span className={cn("absolute inset-y-0 start-0 rounded-full bg-ink transition-all duration-700", done ? "w-full" : "w-0")} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
