import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PayInFullForm from "@/components/payInvoice/PayInFullForm";
import { PayPage } from "@/components/payInvoice/ui";
import { payInvoiceEnabled } from "@/lib/payInvoice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pay your invoice in full", robots: { index: false, follow: false } };

export default function PayInFullPage() {
  if (!payInvoiceEnabled()) notFound();
  return (
    <PayPage>
      {/* The publishable key is public by design. It is read here at request time, so no rebuild is needed to change it. */}
      <PayInFullForm publishableKey={process.env.STRIPE_PUBLISHABLE_KEY ?? ""} />
    </PayPage>
  );
}
