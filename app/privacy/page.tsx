import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { publicPageMetadata } from "@/lib/seo";

const PRIVACY_EMAIL = "hello@doctivahealth.com";

export const metadata: Metadata = publicPageMetadata({
  title: "Privacy policy",
  description: `How ${BRAND.name} (doctiva.health) collects, uses, shares, and protects your personal and health information, including AI features, video visits, and account deletion.`,
  path: "/privacy",
});

function Mail() {
  return <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="December 14, 2026">
      <section className="flex flex-col gap-2">
        <p>
          We are committed to protecting your privacy and we take great care with patient information. This policy explains how {BRAND.name}{" "}
          collects, uses, shares, and protects your personal and health data. If you have any questions, contact us at <Mail />.
        </p>
        <p>Effective date: December 14, 2026</p>
        <p>
          This Privacy Policy forms part of our <a href="/terms">Terms of Service</a>. By using {BRAND.name}, you agree to the practices described here.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>1. Who we are</h2>
        <p>
          1.1 {BRAND.name} (doctiva.health) operates the {BRAND.name} platform and decides how your personal data is processed in connection with it. For any privacy question or request, you can contact us by email at <Mail /> or through our{" "}
          <a href="/contact">contact page</a>.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>2. What we collect</h2>
        <ul>
          <li>Account and contact data: your name, email address, password (stored by our authentication provider), phone number, and the role you choose (patient or doctor). If you sign in with Google, we receive your name and email address from Google.</li>
          <li>Health data (sensitive personal data): the symptoms, age, gender, and city you enter in the symptom check or intake form, allergies, medicines, visit notes, chat messages and voice notes in a visit, consultation records, and prescriptions.</li>
          <li>Call recordings and transcripts: only when both you and the doctor agree to recording for that visit.</li>
          <li>Doctor application data: professional details, PMDC registration, qualifications, CNIC and certificate documents, signature, clinic details, and payout details. These are reviewed by our team, and documents such as CNIC and certificates are never shown on the public doctor profile.</li>
          <li>Payment data: bank-transfer references and the receipt you upload, and refund details. We do not collect or store card numbers.</li>
          <li>Messages you send us through the contact form or WhatsApp.</li>
          <li>Usage and technical data: server logs and the IP address, device, and browser information needed to run and secure the site, and reminder logs (which channel was used and whether the message was sent).</li>
          <li>Cookies and browser storage, as described in section 8.</li>
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2>3. Consent and lawful basis</h2>
        <p>
          3.1 We process your personal data to provide the service you ask for, on the basis of your consent, to perform our agreement with you, and to comply with applicable law, including the laws of Pakistan.
        </p>
        <p>
          3.2 For sensitive personal data, including health data, we rely on your explicit consent, given when you submit your symptoms, book a visit, or share information with your doctor. Recording a visit needs a separate agreement from both you and the doctor. You may withdraw consent at any time, which may affect our ability to provide some services, and does not undo care that has already been given.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>4. How we use your data</h2>
        <ul>
          <li>To provide the service: checking your symptoms, suggesting a suitable specialty, connecting you with a doctor, running video visits, and delivering doctor-signed prescriptions.</li>
          <li>To run the AI features described in section 10.</li>
          <li>To verify doctors before their profile goes live.</li>
          <li>To confirm bank-transfer payments and handle refunds, send appointment reminders and service messages, provide support, keep the platform secure, and comply with law.</li>
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2>5. How we share your data</h2>
        <p>
          5.1 The doctor assigned to your visit sees the information needed for your care, such as your intake details, symptoms, visit notes, and prescriptions. Your doctor-signed prescription is available to you.
        </p>
        <p>
          5.2 We share data with service providers who help us run {BRAND.name}, under confidentiality obligations:
        </p>
        <ul>
          <li>Supabase: accounts, the database, and stored files such as receipts, documents, and recordings.</li>
          <li>Vercel: hosting the website and its API.</li>
          <li>xAI: AI symptom organisation, AI drafts for the doctor, and speech-to-text.</li>
          <li>Twilio: video and phone call connections, and appointment reminders by WhatsApp or, if WhatsApp is not available, by SMS.</li>
          <li>Google: only if you choose to sign in with Google.</li>
        </ul>
        <p>
          5.3 We may disclose data where required by law, or to protect rights, safety, or the integrity of the service. We do not sell your personal data.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>6. Cross-border transfer and storage</h2>
        <p>
          6.1 Your data is stored with our cloud providers, Supabase and Vercel. Some of our providers store or process data outside Pakistan. Where that happens, we rely on safeguards offered by those providers that are intended to protect your data to a comparable standard, and on your consent to use the service.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>7. Retention, security, and breaches</h2>
        <p>
          7.1 We keep personal data for as long as needed to provide the service and as required by law. Account details stay while your account is open. Consultation records, prescriptions, booking details, and payment records are kept so you and your doctor can refer back to the care, and to deal with a complaint, a refund, or a legal claim. You can delete your account from your settings or ask us by email. When you do, your login is deleted, your uploaded files (profile photos, documents, signatures, receipts, and prescription PDFs) are removed, call recording links are cleared, and your personal identifiers are removed from your records. The medical records themselves are kept in anonymised form.
        </p>
        <p>
          7.2 We use technical and organisational measures to protect your data, including encryption in transit, access rules that limit health data to you, your assigned doctor, and authorised staff, and keeping raw AI prescription drafts visible only to the assigned doctor. No system is completely secure. If a breach affecting your data occurs, we will act in line with applicable law and take reasonable steps to notify you and the relevant authorities where required.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>8. Cookies and browser storage</h2>
        <p>
          8.1 We do not use advertising or analytics cookies. We use only what the site needs to work: cookies and browser storage that keep you signed in, a cookie that remembers your light or dark theme choice, and temporary browser storage that holds your symptom-check answers while you book, which expires after one hour. You can clear cookies and site data in your browser settings, but you may then be signed out.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>9. Your rights and children</h2>
        <p>
          9.1 You may ask to access or correct your personal data, request deletion of your account and data, or withdraw consent, by emailing <Mail />. We will respond within a reasonable period, usually within 30 days.
        </p>
        <p>
          9.2 If a visit is for a child, a parent or guardian should book it and share the child&apos;s information, and the child&apos;s data is used only to provide that care.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>10. Use of Artificial Intelligence</h2>
        <p>
          10.1 {BRAND.name} uses AI for certain features: the symptom check, which organises what you type and suggests a specialty; turning visit recordings and voice notes into text; and preparing draft notes and draft prescriptions for the doctor.
        </p>
        <p>
          10.2 The symptoms you enter, and the recording or voice notes from a visit, are sent to our AI provider to produce these results. AI output is for guidance and for the doctor&apos;s review only. It is not a diagnosis, not a prescription, and not medical advice. Raw AI prescription drafts can be seen only by the assigned doctor, and only your doctor can review, change, and sign a prescription.
        </p>
        <p>
          10.3 Some AI processing is done by a third-party AI provider, xAI, acting on our behalf.
        </p>
        <p>
          10.4 We do not sell your personal or health data, and we do not use it to train our own AI models.
        </p>
        <p>
          10.5 You can choose not to use the AI symptom check, and a visit is recorded only if both you and the doctor agree. For other requests about AI processing, email <Mail />.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>Emergencies</h2>
        <p>
          {BRAND.name} is not an emergency service. {EMERGENCY_NOTICE} Do not wait for a message in the app.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <p>
          {BRAND.name} (doctiva.health). Questions about privacy: <Mail />
        </p>
      </section>
    </LegalPage>
  );
}
