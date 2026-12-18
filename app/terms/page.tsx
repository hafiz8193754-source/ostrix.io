import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { LICENSING_NOTE } from "@/lib/company";
import { EMERGENCY_NOTICE } from "@/lib/emergency";
import { publicPageMetadata } from "@/lib/seo";

const LEGAL_EMAIL = "hello@doctiva.health";

export const metadata: Metadata = publicPageMetadata({
  title: "Terms of Use",
  description: `The terms for using ${BRAND.name} (doctiva.health) to check symptoms, book an online doctor visit, and receive a doctor-signed prescription.`,
  path: "/terms",
});

function Mail() {
  return <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="December 14, 2026">
      <section className="flex flex-col gap-2">
        <p>Effective date: December 14, 2026</p>
        <p>
          <strong>Definitions.</strong> &quot;Agreement&quot; means these Terms of Use together with the <Link href="/privacy">Privacy Policy</Link>, the{" "}
          <Link href="/payment-terms">Payment Terms</Link>, the <Link href="/refund">Refund Policy</Link>, and the Cancellation and Delivery policies on the Payment Terms page. &quot;{BRAND.name}&quot;, &quot;we&quot;, &quot;us&quot; means the operator of the {BRAND.name} platform at doctiva.health. &quot;Platform&quot; means the {BRAND.name} website and related services. &quot;Services&quot; means everything offered on the Platform. &quot;You&quot; means anyone who uses the Services, as a patient or as a doctor. &quot;Doctor&quot; means an independent, PMDC-registered doctor who offers consultations through the Platform.
        </p>
        <p>
          These Terms of Use, together with the other parts of the Agreement, govern your access to and use of {BRAND.name}. By using the Services, creating an account, or ticking the agreement box when you sign up, you confirm that you have read, understood, and agree to the Agreement. If you do not agree, please do not use the Services.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>1. About {BRAND.name} and the role it plays</h2>
        <p>1.1 {BRAND.name} is a technology platform that helps you describe your symptoms, find a doctor, book an online visit, join that visit, and receive a prescription signed by the doctor.</p>
        <p>1.2 {BRAND.name} does not itself provide medical care. Consultations, diagnoses, treatment, and prescriptions are provided by the independent doctors you book through the Platform, who are responsible for them. {BRAND.name} does not practise medicine and does not interfere with a doctor&apos;s professional judgement.</p>
        <p>1.3 Doctor profiles, search results, and listings are shown for information and convenience. They are not a recommendation or guarantee by {BRAND.name} of any doctor or of the outcome of any consultation.</p>
        <p>1.4 Your choice to consult a doctor, and to follow any advice given, is made at your own discretion.</p>
        <p>1.5 When {BRAND.name} connects you with a doctor, it acts as an intermediary. When it provides the Platform, its booking and visit tools, and its AI features, it provides those technology services in its own right, with reasonable skill and care.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>2. Acceptance of these terms</h2>
        <p>2.1 You accept the Agreement when you create an account and tick the agreement box, or when you use any part of the Services. Electronic acceptance is valid under the Electronic Transactions Ordinance, 2002.</p>
        <p>2.2 Records of your bookings, payments, and communications kept by {BRAND.name} in electronic form may be relied on as evidence of your use of the Services.</p>
        <p>2.3 If you use the Services for another person, for example a child or a family member, you confirm that you are authorised to do so and to accept the Agreement on their behalf.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>3. Eligibility and booking for others</h2>
        <p>3.1 You must be able to enter into a binding contract under the Contract Act, 1872 to create an account in your own name.</p>
        <p>3.2 A visit for a child should be booked by a parent or legal guardian, who accepts the Agreement and consents to the child&apos;s information being used to provide that care, as described in the Privacy Policy.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>4. No medical advice from the platform</h2>
        <p>4.1 Information on the Platform, including AI symptom-check results and suggested specialties, is general information only. It is not medical advice and is not a substitute for a consultation with a qualified doctor.</p>
        <p>4.2 Always seek the advice of a qualified doctor about a medical condition, and never delay getting that advice because of something you read on the Platform.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>5. No doctor–patient relationship with {BRAND.name}</h2>
        <p>5.1 Using the Services, including the symptom check, booking a visit, or receiving a prescription, does not create a doctor–patient relationship between you and {BRAND.name}.</p>
        <p>5.2 Any doctor–patient relationship is formed only between you and the doctor you consult, and is governed by that doctor&apos;s professional duties.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>6. Doctors and clinical responsibility</h2>
        <p>6.1 {LICENSING_NOTE}</p>
        <p>6.2 Each doctor is responsible for the consultation, advice, diagnosis, treatment, and any prescription they provide, and for meeting the professional standards that apply to them.</p>
        <p>6.3 We check a doctor&apos;s PMDC registration before their profile goes live. We do not guarantee a doctor&apos;s availability or the outcome of any consultation.</p>
        <p>6.4 To the maximum extent permitted by law, {BRAND.name} is not liable for the clinical acts or omissions of a doctor. Any claim about the care itself lies against the doctor.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>7. The services</h2>
        <p>7.1 The Services currently include: an AI symptom check that suggests a suitable specialty; doctor listings and profiles; booking an online visit in an available time slot, or a walk-in visit where a doctor offers it; online video visits with visit chat and voice notes; intake forms; doctor-signed digital prescriptions with a verification code; appointment reminders; and payment by Easypaisa, JazzCash, or bank transfer.</p>
        <p>7.2 Payments, refunds, cancellations, and how the service is delivered are covered by the <Link href="/payment-terms">Payment Terms</Link> and the <Link href="/refund">Refund Policy</Link>. If those policies conflict with these Terms on a payment, refund, or cancellation matter, the policy prevails for that matter. The Privacy Policy governs personal data.</p>
        <p>7.3 We may add, change, suspend, or withdraw features of the Services.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>8. Registration and account security</h2>
        <p>8.1 You need an account to book. You can sign up with an email address and password or with Google. Give accurate, current information, including a name and phone number the doctor can use to reach you, and keep it up to date.</p>
        <p>8.2 Keep your password to yourself. You are responsible for activity under your account, and you should tell us promptly at <Mail /> if you think someone else is using it.</p>
        <p>8.3 We may suspend or restrict an account where we reasonably believe the registration details are false, the account has been compromised, or the Agreement has been breached.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>9. Acceptable use</h2>
        <p>9.1 Use the Services only for lawful purposes and in line with the Agreement.</p>
        <p>9.2 You must not: use false identities or impersonate anyone; try to read another person&apos;s records or account; interfere with, overload, or attempt to gain unauthorised access to the Platform; introduce harmful code; copy or scrape doctor profiles or other content without permission; or use the AI tools to produce harmful or unlawful content.</p>
        <p>9.3 We may suspend an account that breaks these rules or that we reasonably believe is unsafe.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>10. Information you provide</h2>
        <p>10.1 You keep ownership of the information you submit, such as your symptoms, intake answers, messages, and voice notes. You allow us to store and use it to provide the Services to you, as described in the Privacy Policy.</p>
        <p>10.2 You are responsible for making sure the information you enter about yourself, or about someone you are allowed to book for, is accurate.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>11. Intellectual property</h2>
        <p>11.1 The Platform, including the {BRAND.name} name, logo, design, software, and text, belongs to {BRAND.name} or its licensors and is protected by applicable intellectual property laws, including the Copyright Ordinance, 1962 and the Trade Marks Ordinance, 2001.</p>
        <p>11.2 We give you a limited, personal, non-transferable licence to use the Services for your own, non-commercial purposes. Do not copy, modify, sell, or redistribute the Platform or its content except as the law allows.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>12. Third-party services</h2>
        <p>12.1 The Services rely on third-party providers, such as Supabase, Vercel, xAI, Twilio, and Google sign-in, and may link to third-party sites, such as WhatsApp or a map or pharmacy listing.</p>
        <p>12.2 We do not control third-party services, and your use of them is also subject to their own terms.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>13. Artificial intelligence features</h2>
        <p>13.1 {BRAND.name} uses AI to organise what you type in the symptom check and suggest a specialty, to turn visit recordings and voice notes into text, and to prepare draft notes and draft prescriptions for the doctor.</p>
        <p>13.2 AI output is generated automatically and may be incomplete or wrong. It is not a diagnosis, not medical advice, and not a prescription. Raw AI prescription drafts are visible only to the assigned doctor, and only the doctor decides on your care and signs a prescription.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>14. Emergencies and clinical safety</h2>
        <p>14.1 {BRAND.name} is not for emergencies and is not an emergency or monitoring service. If you have chest pain, trouble breathing, severe bleeding, a collapse, or any other emergency, get help immediately. {EMERGENCY_NOTICE}</p>
        <p>14.2 Online consultations have limits and are not suitable for every condition. A doctor may decide that an in-person examination or referral is needed, and may decline to diagnose, prescribe, or treat remotely.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>15. Privacy and personal data</h2>
        <p>15.1 How we collect, use, store, and protect your personal and health data is explained in the <Link href="/privacy">Privacy Policy</Link>, which forms part of the Agreement.</p>
        <p>15.2 Do not share or misuse another person&apos;s personal data that you see through the Services, except as the Agreement and the law allow.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>16. Payments</h2>
        <p>16.1 Consultation fees are paid by Easypaisa, JazzCash, or bank transfer, using the payment details shown in My care. After paying, you submit the transaction reference or ID and a receipt or screenshot in My care. A booking is confirmed once we approve your payment, or straight away when no fee is due. Details are in the <Link href="/payment-terms">Payment Terms</Link>.</p>
        <p>16.2 Refunds are sent back to the same account or wallet the payment came from, as described in the <Link href="/refund">Refund Policy</Link>.</p>
        <p>16.3 The doctor&apos;s consultation fee is shown before you book.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>17. Disclaimer</h2>
        <p>17.1 To the maximum extent permitted by law, the Platform is provided on an &quot;as is&quot; and &quot;as available&quot; basis. We do not promise that it will always be uninterrupted, timely, or error-free, or that AI output will always be accurate.</p>
        <p>17.2 Nothing in these Terms removes any right or remedy you have under applicable Pakistani law, including consumer-protection law, that cannot lawfully be excluded.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>18. Limitation of liability</h2>
        <p>18.1 To the maximum extent permitted by law, {BRAND.name} is not liable for indirect or consequential loss arising from the Services.</p>
        <p>18.2 To the maximum extent permitted by law, {BRAND.name} is not liable for loss arising from a doctor&apos;s clinical decisions, from reliance on AI output, or from events beyond our reasonable control.</p>
        <p>18.3 Nothing in these Terms excludes liability for death or personal injury caused by negligence, for fraud, or for anything else that applicable law does not allow us to exclude.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>19. Your responsibility</h2>
        <p>19.1 To the extent permitted by law, you are responsible for claims and losses caused by your breach of the Agreement or of the law, or by your misuse of another person&apos;s information.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>20. Suspension, closing your account, and termination</h2>
        <p>20.1 The Agreement applies for as long as you use the Services. You may stop using the Services and delete your account at any time from your settings.</p>
        <p>20.2 We may suspend or close an account that breaches the Agreement or the law, or where needed to protect users or doctors.</p>
        <p>20.3 Provisions that by their nature should continue, such as those on clinical responsibility, intellectual property, liability, and governing law, continue after your account ends.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>21. Governing law and disputes</h2>
        <p>21.1 The Agreement is governed by the laws of the Islamic Republic of Pakistan.</p>
        <p>21.2 If you have a complaint or dispute, please contact us first at <Mail />, and we will try to resolve it in good faith.</p>
        <p>21.3 If a dispute cannot be resolved that way, it will be dealt with under the laws of Pakistan by the competent courts in Pakistan. This does not remove any right you have under consumer-protection law to approach a consumer court.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>22. Changes to these terms</h2>
        <p>22.1 We may update the Agreement from time to time. The current version is published on the Platform with its &quot;Last updated&quot; date. If you keep using the Services after a change, you accept the updated terms. If you do not agree, please stop using the Services.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>23. Notices, contact, and complaints</h2>
        <p>23.1 We may send you notices through the Platform, by email, or by WhatsApp or SMS reminders. You can contact us, or send a complaint, by email at <Mail /> or through our <Link href="/contact">contact page</Link>.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>24. General provisions</h2>
        <p>24.1 The Agreement is the entire agreement between you and {BRAND.name} about the Services.</p>
        <p>24.2 If any part of the Agreement is found invalid, the rest continues to apply.</p>
        <p>24.3 If we do not enforce a right straight away, we have not given it up.</p>
        <p>24.4 We are not liable for delays caused by events beyond our reasonable control.</p>
        <p>24.5 Headings are for convenience only.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>25. Online consultations</h2>
        <p>25.1 An online consultation connects you with an independent doctor by video through the Platform, with visit chat and voice notes. {BRAND.name} provides the technology; the doctor provides the medical consultation.</p>
        <p>25.2 Doctors offering consultations must be registered with the PMDC, and we verify that registration before a profile goes live.</p>
        <p>25.3 Remote care has limits. The doctor may decide an in-person visit, test, or referral is needed. Online consultations are not for emergencies; see section 14.</p>
        <p>25.4 Any prescription is issued by the doctor in their professional judgement and under applicable Pakistani law. The doctor may decline to prescribe, or ask you to be seen in person, where that is clinically appropriate. Controlled or restricted medicines may require an in-person assessment.</p>
        <p>25.5 By joining a visit you agree to receive care remotely. A visit is recorded only if both you and the doctor agree. Your signed prescription and visit records are available in your account.</p>
        <p>25.6 Fees, cancellations, and no-shows are covered by the <Link href="/payment-terms">Payment Terms</Link> and the <Link href="/refund">Refund Policy</Link>.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2>26. Doctors using {BRAND.name}</h2>
        <p>26.1 Doctors who register must give accurate professional details and documents, keep their PMDC registration valid, and follow professional standards and applicable law.</p>
        <p>26.2 A doctor is responsible for reviewing any AI draft and for the content of every prescription they sign.</p>
      </section>
    </LegalPage>
  );
}
