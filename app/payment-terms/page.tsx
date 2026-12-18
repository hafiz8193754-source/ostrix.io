import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { publicPageMetadata } from "@/lib/seo";

const LEGAL_EMAIL = "hello@doctiva.health";

export const metadata: Metadata = publicPageMetadata({
  title: "Payment Terms & Conditions",
  description: `How consultation fees on ${BRAND.name} are paid by Easypaisa, JazzCash, or bank transfer, how the service is delivered, and the refund and cancellation rules.`,
  path: "/payment-terms",
});

function Mail() {
  return <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;
}

const ANCHOR = "scroll-mt-24";

export default function PaymentTermsPage() {
  return (
    <LegalPage title="Payment Terms & Conditions" updated="December 14, 2026">
      <section className="flex flex-col gap-2">
        <p>
          These Payment Terms apply when you book a consultation on {BRAND.name} (doctiva.health) and pay the consultation fee. Please read them carefully. By submitting a payment for a booking, you accept these Payment Terms. It is your responsibility to read them before paying.
        </p>
        <p>Effective date: December 14, 2026</p>
        <p>
          These Payment Terms form part of the <Link href="/terms">Terms of Use</Link>. Refunds are governed by the Refund Policy, and cancellations and no-shows by the Cancellation Policy. Both are set out below, and the full Refund Policy is on the <Link href="/refund">Refund Policy page</Link>.
        </p>
        <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-1">
          <a href="#payment-terms">Payment Terms</a>
          <a href="#cancellation-policy">Cancellation Policy</a>
          <a href="#refund-policy">Refund Policy</a>
          <a href="#delivery-policy">Delivery Policy</a>
        </nav>
      </section>

      <section id="payment-terms" className={`flex flex-col gap-2 ${ANCHOR}`}>
        <h2>Payment Terms</h2>
        <h3 className="font-display text-lg font-bold text-text-primary">1. How payment works</h3>
        <p>1.1 Consultation fees on {BRAND.name} can be paid by Easypaisa, JazzCash, or bank transfer. After you book, My care shows the payment details and the amount due. You pay the fee by Easypaisa, JazzCash, or bank transfer, then enter the transaction reference or ID and upload your receipt or screenshot in My care. We do not take card payments on the site.</p>
        <p>1.2 Our team checks the transfer. Your booking is confirmed once the payment is approved, or straight away when no fee is due. If a payment is rejected, you can submit it again with the correct details.</p>
        <p>1.3 You are responsible for entering the correct reference, paying the correct amount, and making sure you are allowed to use the account or wallet you pay from.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">2. Prices and fees</h3>
        <p>2.1 The doctor&apos;s consultation fee is shown in Pakistani rupees (PKR) on the doctor&apos;s profile and before you book. You pay the fee shown for your booking. We do not add a separate online payment charge.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">3. Failed or incorrect payments</h3>
        <p>3.1 Please keep a record of each payment. If you think a payment is wrong, was not matched to your booking, or was made twice, email <Mail /> with the appointment date, the doctor&apos;s name, and the transaction reference or ID. A duplicate or incorrect payment that we confirm will be refunded to the account it came from.</p>
        <p>3.2 For your own security, do not share your banking or wallet passwords or one-time codes with anyone. {BRAND.name} will never ask for them.</p>
      </section>

      <section id="cancellation-policy" className={`flex flex-col gap-2 ${ANCHOR}`}>
        <h2>Cancellation Policy</h2>
        <p>This Cancellation Policy explains how to cancel a booking and what happens if you do not attend. It forms part of the Terms of Use.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">1. Cancelling a booking</h3>
        <p>1.1 You can cancel a booking from your account. You can also ask us to cancel by emailing <Mail /> from the address on your account.</p>
        <p>1.2 If you cancel at least 24 hours before the appointment time, you receive a refund of the fee you paid.</p>
        <p>1.3 If you cancel less than 24 hours before the appointment time, there is no refund.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">2. Rescheduling</h3>
        <p>2.1 {BRAND.name} does not currently have a reschedule option. To change the time, cancel the booking and book a new slot. The cancellation rules above decide whether the fee for the cancelled booking is refunded.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">3. No-shows</h3>
        <p>3.1 If you do not join your visit, the doctor may mark the booking as a no-show. There is no refund for a no-show.</p>
        <p>3.2 If the doctor does not join the visit, you receive a full refund.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">4. Cancellation by the doctor</h3>
        <p>4.1 If the doctor cancels your appointment, we will let you know, and you receive a full refund. You can book another time or another doctor.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">5. Your statutory rights</h3>
        <p>5.1 Nothing in this Cancellation Policy removes any right you have under applicable consumer-protection law that cannot lawfully be excluded.</p>
      </section>

      <section id="refund-policy" className={`flex flex-col gap-2 ${ANCHOR}`}>
        <h2>Refund Policy</h2>
        <p>
          This is a summary. The full <Link href="/refund">Refund Policy</Link> explains when a fee is refunded and how to ask.
        </p>
        <ul>
          <li>You receive a full refund if the doctor cancels the appointment.</li>
          <li>You receive a full refund if the doctor does not join the visit.</li>
          <li>You receive a refund if you cancel at least 24 hours before the appointment time.</li>
          <li>A consultation that has been completed is not refunded.</li>
        </ul>
        <p>If you cancel less than 24 hours before the appointment time, or you do not attend the visit, there is no refund. Approved refunds are sent back to the same account or wallet the payment came from. To ask for a refund, email <Mail /> from the address on your account with the appointment date, the doctor&apos;s name, and the transaction reference or ID.</p>
      </section>

      <section id="delivery-policy" className={`flex flex-col gap-2 ${ANCHOR}`}>
        <h2>Delivery Policy</h2>
        <p>This Delivery Policy explains how the {BRAND.name} service is delivered to you. {BRAND.name} is a digital service, so there is no physical delivery of any product.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">1. How your consultation is delivered</h3>
        <p>1.1 After you book, the appointment appears in My care. If a fee is due, it is confirmed once your payment is approved.</p>
        <p>1.2 At the appointment time, you join the online video visit from your account, on a device with a camera, microphone, and internet connection. You are responsible for your device and connection.</p>
        <p>1.3 We send appointment reminders by WhatsApp or, if WhatsApp is not available, by SMS, to the phone number on your account, about an hour before the visit. Booking updates also appear in your notifications on the Platform.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">2. Prescriptions and records</h3>
        <p>2.1 If the doctor issues a prescription, it is signed digitally by the doctor and made available in My care as a PDF you can download. Each signed prescription has a verification code that can be checked on our verification page.</p>
        <p>2.2 {BRAND.name} does not sell, dispense, or deliver medicines. If you need medicine, you arrange it yourself with a pharmacy of your choice.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">3. Problems receiving the service</h3>
        <p>3.1 If you cannot join your visit, cannot find your prescription, or did not receive a reminder, contact us at <Mail /> or through our <Link href="/contact">contact page</Link>. If the doctor did not join, the Refund Policy applies.</p>

        <h3 className="font-display text-lg font-bold text-text-primary">4. Your statutory rights</h3>
        <p>4.1 Nothing in this Delivery Policy removes any right you have under applicable consumer-protection law that cannot lawfully be excluded.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>Governing law and disputes</h2>
        <p>These Payment Terms are governed by the laws of the Islamic Republic of Pakistan, and the competent courts in Pakistan have jurisdiction. Please contact us first at <Mail /> so we can try to resolve any dispute.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>Changes</h2>
        <p>We may update these Payment Terms from time to time. The current version is published on this page with its &quot;Last updated&quot; date.</p>
      </section>
    </LegalPage>
  );
}
