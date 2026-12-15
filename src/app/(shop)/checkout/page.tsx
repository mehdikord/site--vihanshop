import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm, CheckoutSkeleton } from "@/components/checkout/checkout-form";
import { getAddresses } from "@/lib/server/account";
import { getShippingOptions } from "@/lib/server/catalog";
import { getGeo } from "@/lib/server/geo";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "تکمیل اطلاعات خرید", robots: { index: false } };

// per-customer page (saved addresses)
export const instant = false;

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutLoader />
    </Suspense>
  );
}

async function CheckoutLoader() {
  const user = await requireUser("/checkout");
  const [shippingOptions, addresses, geo] = await Promise.all([getShippingOptions(), getAddresses(user.id), getGeo()]);
  return (
    <CheckoutForm
      shippingOptions={shippingOptions}
      addresses={addresses}
      geo={geo}
      recipient={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone }}
    />
  );
}
