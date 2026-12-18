import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { publicPageMetadata } from "@/lib/seo";

const LEGAL_EMAIL = "hello@doctiva.health";

export const metadata: Metadata = publicPageMetadata({
  title: "Refund Policy",
  description: `When a consultation fee on ${BRAND.name} is refunded, and how to ask for one.`,
  path: "/refund",
});

function Mail() {
  return <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;
}

export default function RefundPage() {
  return (
    <LegalPage title="Refund Policy" updated="December 14, 2026">
      <section className="flex flex-col gap-2">
        <p>
          This Refund Policy explains when a consultation fee is returned to you, and how. It applies to consultations booked on {BRAND.name} (doctiva.health) and forms part of the <Link href="/terms">Terms of Use</Link> and the{" "}
          <Link href="/payment-terms">Payment Terms</Link>.
        </p>
        <p>Effective date: December 14, 2026</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>How you pay</h2>
        <p>Consultation fees on {BRAND.name} can be paid by Easypaisa, JazzCash, or bank transfer. The payment details and amount are shown in My care after you book. After paying, you submit the transaction reference or ID and a receipt or screenshot, which we review before the booking is confirmed. We do not take card payments on the site.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>1. When you get a refund</h2>
        <ul>
          <li>You receive a full refund if the doctor cancels the appointment.</li>
          <li>You receive a full refund if the doctor does not join the visit.</li>
          <li>You receive a refund if you cancel at least 24 hours before the appointment time.</li>
          <li>A consultation that has been completed is not refunded.</li>
        </ul>
        <p>A completed consultation is one where you and the doctor connected for the visit, or the doctor finished the consultation and issued or declined a prescription after seeing you.</p>
        <p>If you cancel less than 24 hours before the appointment time, or you do not attend the visit, there is no refund. If we confirm that you paid twice or paid the wrong amount, the extra amount is refunded.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>2. How refunds are given</h2>
        <p>2.1 Where a refund is due, we send it back to the same account or wallet (Easypaisa, JazzCash, or bank account) the payment came from. We do not give refunds in cash.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>3. How to ask</h2>
        <p>
          Email <Mail /> from the address on your account. Include the appointment date, the doctor&apos;s name, and the transaction reference or ID. We reply by email and, where a refund is due, send it back to the account or wallet the payment came from.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>4. Your statutory rights</h2>
        <p>Nothing in this Refund Policy removes any right or remedy you have under applicable consumer-protection law that cannot lawfully be excluded.</p>
      </section>
    </LegalPage>
  );
}
