import Link from "next/link";
import { ArrowLeft, Gift, Sparkles } from "lucide-react";

const budgets = [
  {
    amount: "۲ میلیون",
    max: 2_000_000,
    description: "هدیه‌های کوچک و دوست‌داشتنی",
    tone: "bg-coral-soft",
  },
  {
    amount: "۵ میلیون",
    max: 5_000_000,
    description: "انتخاب‌های خاص برای یک عزیز",
    tone: "bg-sand",
  },
  {
    amount: "۱۰ میلیون",
    max: 10_000_000,
    description: "هدیه‌های چشمگیر و به‌یادماندنی",
    tone: "bg-milk",
  },
] as const;

export function GiftByBudget() {
  return (
    <section className="container-x py-8 md:py-12" aria-labelledby="gift-by-budget-title">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-5 py-7 text-white md:px-8 md:py-9 lg:px-10">
        <span className="pointer-events-none absolute -start-20 -top-24 -z-10 size-64 rounded-full bg-coral/45 blur-3xl" />
        <span className="pointer-events-none absolute -bottom-28 -end-16 -z-10 size-72 rounded-full bg-apricot/20 blur-3xl" />

        <div className="mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-apricot">
              <Gift className="size-4" /> انتخاب راحت‌تر هدیه
            </span>
            <h2 id="gift-by-budget-title" className="text-xl font-black md:text-3xl">
              خرید هدیه با هر مبلغی که می‌خوای
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              بودجه‌ات را انتخاب کن تا پیشنهادهای مناسب همان بازه را یک‌جا ببینی.
            </p>
          </div>
          <Sparkles className="hidden size-10 text-apricot/80 md:block" aria-hidden="true" />
        </div>

        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {budgets.map((budget) => (
            <Link
              key={budget.max}
              href={`/products?max=${budget.max}&sort=expensive`}
              aria-label={`مشاهده هدیه‌ها تا ${budget.amount} تومان`}
              className={`group flex min-h-36 flex-col items-start justify-between rounded-3xl p-5 text-ink transition duration-300 hover:-translate-y-1 hover:shadow-xl ${budget.tone}`}
            >
              <span className="text-xs font-bold text-ink/55">خرید تا سقف</span>
              <span className="mt-2 text-2xl font-black md:text-3xl">
                {budget.amount} <span className="text-sm font-bold">تومان</span>
              </span>
              <span className="mt-5 flex w-full items-center justify-between gap-3 border-t border-ink/10 pt-4 text-xs font-bold sm:text-sm">
                {budget.description}
                <ArrowLeft className="size-4 shrink-0 transition-transform group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
