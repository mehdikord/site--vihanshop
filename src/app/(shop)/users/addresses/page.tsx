import type { Metadata } from "next";
import { AddressBook } from "@/components/account/address-book";
import { PageTitle } from "@/components/account/ui";
import { getAddresses } from "@/lib/server/account";
import { getGeo } from "@/lib/server/geo";
import { requireUser } from "@/lib/server/user-auth";

export const metadata: Metadata = { title: "نشانی‌ها" };
// per-customer page (session + live data)
export const instant = false;

export default async function AddressesPage() {
  const user = await requireUser("/users/addresses");
  const [addresses, geo] = await Promise.all([getAddresses(user.id), getGeo()]);
  return (
    <>
      <PageTitle title="نشانی‌ها" description="هنگام ثبت سفارش، یکی از این نشانی‌ها را برای ارسال انتخاب می‌کنید." />
      <AddressBook addresses={addresses} geo={geo} />
    </>
  );
}
