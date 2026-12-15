import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSkeleton } from "@/components/checkout/checkout-form";
import { InvoiceView } from "@/components/checkout/invoice-view";
import { getShippingOptions } from "@/lib/server/catalog";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "فاکتور و پرداخت", robots: { index: false } };

// placing an order needs a signed-in customer
export const instant = false;

export default function InvoicePage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <InvoiceLoader />
    </Suspense>
  );
}

async function InvoiceLoader() {
  await requireUser("/checkout/invoice");
  const shippingOptions = await getShippingOptions();
  return <InvoiceView shippingOptions={shippingOptions} />;
}
