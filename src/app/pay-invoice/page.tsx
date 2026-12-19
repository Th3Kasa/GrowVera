import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PayPage, payButton, payCard, payHeading, payText } from "@/components/payInvoice/ui";
import { h1 } from "@/components/home/ui";
import { PAY_INVOICE, payInvoiceEnabled } from "@/lib/payInvoice";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pay your invoice", robots: { index: false, follow: false } };

const OPTIONS = [
  {
    title: "Pay in Full (Card)",
    text: "Settle your invoice straight away by credit or debit card. You'll need the amount and the invoice number from your invoice.",
    href: PAY_INVOICE.full,
    cta: "Pay in full",
  },
  {
    title: "Pay in Instalments",
    text: "Ask to split your invoice into monthly payments. Tell us what would suit you and we'll reply by email.",
    href: PAY_INVOICE.instalments,
    cta: "Pay in instalments",
  },
];

export default function PayInvoicePage() {
  if (!payInvoiceEnabled()) notFound();
  return (
    <PayPage>
      <h1 style={{ ...h1, fontSize: "clamp(2rem, 3vw, 2.25rem)", margin: 0 }}>Pay Your Invoice</h1>
      <p style={{ ...payText, marginTop: "0.9rem" }}>You can settle your invoice using one of the options below. Pay in full by card, or ask to pay in instalments.</p>
      <div className="grid gap-5 md:grid-cols-2 md:gap-7" style={{ marginTop: "clamp(2rem, 4vw, 3.4rem)" }}>
        {OPTIONS.map((o) => (
          <section key={o.href} className="flex flex-col items-start p-5 md:p-[1.875rem]" style={payCard}>
            <h2 style={payHeading}>{o.title}</h2>
            <p style={{ ...payText, marginBottom: "2.1rem" }}>{o.text}</p>
            <Link href={o.href} prefetch={false} className="gv-btn" style={{ ...payButton, marginTop: "auto" }}>{o.cta}</Link>
          </section>
        ))}
      </div>
    </PayPage>
  );
}
