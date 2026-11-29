import type { Metadata } from "next";
import { InvoiceView } from "@/components/checkout/invoice-view";

export const metadata: Metadata = { title: "فاکتور و پرداخت" };

export default function InvoicePage() {
  return <InvoiceView />;
}
