"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { CONTACT_TOPICS } from "@/lib/contact";

const input =
  "h-12 w-full min-w-0 rounded-xl border border-border bg-bg-elevated px-3 text-base text-text-primary placeholder:text-text-muted outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";
const label = "flex min-w-0 flex-col gap-1.5 text-sm font-medium text-text-primary";

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          topic: fd.get("topic"),
          message: fd.get("message"),
          company: fd.get("company"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send your message. Please try again.");
      form.reset();
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setSending(false);
  }

  if (sent)
    return (
      <div data-testid="contact-success" role="status" className="flex flex-col items-start gap-3 rounded-2xl border border-accent bg-accent-soft p-5">
        <p className="flex items-center gap-2 text-lg font-semibold text-text-primary">
          <CheckCircle2 className="h-6 w-6 text-accent" aria-hidden /> Message sent
        </p>
        <p className="text-sm leading-relaxed text-text-secondary">Thank you for contacting us. Our team will reply to your email as soon as possible.</p>
        <button type="button" onClick={() => setSent(false)} className="rounded text-sm font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          Send another message
        </button>
      </div>
    );

  return (
    <form data-testid="contact-form" onSubmit={onSubmit} className="relative flex min-w-0 flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Your name *
          <input className={input} name="name" autoComplete="name" required maxLength={100} placeholder="Full name" />
        </label>
        <label className={label}>
          Email *
          <input className={input} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} placeholder="you@example.com" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Phone <span className="text-xs font-normal text-text-muted">optional</span>
          <input className={input} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} placeholder="+92 3XX XXXXXXX" />
        </label>
        <label className={label}>
          What is it about?
          <select className={input} name="topic" defaultValue="general">
            {CONTACT_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={label}>
        Message *
        <textarea
          className={`${input} h-auto min-h-[140px] py-2.5`}
          name="message"
          required
          minLength={10}
          maxLength={3000}
          placeholder="Tell us how we can help"
        />
      </label>

      {/* Honeypot: hidden from people and screen readers. */}
      <div aria-hidden className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {error && (
        <p role="alert" data-testid="contact-error" className="rounded-xl border border-red-500/30 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        data-testid="contact-submit"
        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-accent px-6 text-base font-semibold text-accent-fg transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
        {sending ? "Sending…" : "Send message"}
      </button>
      <p className="text-xs text-text-muted">Please don&apos;t include sensitive medical details here. For urgent medical needs, call 1122.</p>
    </form>
  );
}
