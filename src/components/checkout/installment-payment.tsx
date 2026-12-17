"use client";

import Link from "next/link";
import { useSite } from "@/components/site-provider";
import { installmentContact, validSnappPayLink } from "@/lib/payment";

export function InstallmentPayment({ number, url }: { number: string; url?: string | null }) {
  const site = useSite();
  const chat = installmentContact(site.whatsapp.url, number);
  const link = url && validSnappPayLink(url) ? url : null;
  return (
    <div className="mt-5 rounded-2xl bg-coral-soft p-4 text-sm leading-7 print:hidden">
      <p>{link ? "قبل از تأیید، مبلغ صفحه اسنپ‌پی را با مبلغ سفارش تطبیق دهید." : "پرداخت هنوز انجام نشده است. پس از بررسی فروشگاه، لینک اسنپ‌پی در صفحه پیگیری سفارش نمایش داده می‌شود."}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-3 font-bold">
        {link && <a className="rounded-full bg-coral px-5 py-2 text-white" href={link} rel="noopener noreferrer" target="_blank">پرداخت در اسنپ‌پی</a>}
        {!link && (chat ? (
          <a className="rounded-full bg-coral px-5 py-2 text-white" href={chat} rel="noopener noreferrer" target="_blank">درخواست لینک در واتساپ</a>
        ) : <Link href="/contact" className="text-coral-dark underline">تماس با فروشگاه</Link>)}
      </div>
    </div>
  );
}
