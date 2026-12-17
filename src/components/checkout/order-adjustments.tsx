import { formatPrice } from "@/lib/format";

type Totals = { discountTotal: number; cashDiscount: number; installmentFee: number };

export function OrderAdjustments({ order }: { order: Totals }) {
  const rows = [
    { label: "تخفیف کالاها", amount: order.cashDiscount - order.discountTotal },
    { label: "تخفیف نقدی", amount: -order.cashDiscount },
    { label: "کارمزد اسنپ‌پی", amount: order.installmentFee },
  ];
  return rows.filter(({ amount }) => amount !== 0).map(({ label, amount }) => (
    <div key={label} className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-bold tabular-nums">{amount < 0 && "−"}{formatPrice(Math.abs(amount))}</dd>
    </div>
  ));
}
