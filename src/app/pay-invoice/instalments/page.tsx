import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InstalmentForm from "@/components/payInvoice/InstalmentForm";
import { PayPage } from "@/components/payInvoice/ui";
import { payInvoiceEnabled } from "@/lib/payInvoice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pay your invoice in instalments", robots: { index: false, follow: false } };

export default function InstalmentsPage() {
  if (!payInvoiceEnabled()) notFound();
  return (
    <PayPage>
      <InstalmentForm />
    </PayPage>
  );
}
