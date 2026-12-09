"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { topicLabel, type ContactMessage, type ContactStatus } from "@/lib/contact";

const FILTERS: { id: "all" | ContactStatus; label: string }[] = [
  { id: "new", label: "New" },
  { id: "read", label: "Read" },
  { id: "resolved", label: "Resolved" },
  { id: "all", label: "All" },
];

const STATUS_STYLE: Record<ContactStatus, string> = {
  new: "bg-yellow-500/10 text-yellow-700",
  read: "bg-blue-500/10 text-blue-600",
  resolved: "bg-green-500/10 text-green-700",
};

export function ContactMessagesPanel({ session, onUnauthorized }: { session: Session; onUnauthorized: () => void }) {
  const [filter, setFilter] = useState<"all" | ContactStatus>("new");
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const q = filter === "all" ? "" : `?status=${filter}`;
    const res = await fetch(`/api/admin/contact-messages${q}`, { headers: { authorization: `Bearer ${session.access_token}` } });
    if (res.status === 403) return onUnauthorized();
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error || "Could not load messages.");
    setMessages(data.messages || []);
  }, [filter, session.access_token, onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: ContactStatus) {
    setBusy(id);
    const res = await fetch(`/api/admin/contact-messages/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ status }),
    });
    setBusy(null);
    if (res.ok) await load();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Message status">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-[36px] rounded-full border px-3 text-xs font-semibold ${filter === f.id ? "border-accent bg-accent text-accent-fg" : "border-border bg-bg-surface text-text-secondary"}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!messages ? (
        <Loader2 className="h-5 w-5 animate-spin text-text-muted" />
      ) : messages.length === 0 ? (
        <p className="text-sm text-text-muted">No messages here.</p>
      ) : (
        messages.map((m) => (
          <article key={m.id} data-testid="contact-message" className="flex flex-col gap-2 rounded-2xl border border-border bg-bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-text-primary">{m.name}</p>
                <p className="text-xs text-text-muted">
                  {new Date(m.created_at).toLocaleString()} · {topicLabel(m.topic)}
                </p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[m.status]}`}>{m.status}</span>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm text-text-primary">{m.message}</p>
            <div className="flex flex-wrap gap-3 text-xs">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Doctiva")}`} className="flex items-center gap-1 text-accent hover:underline">
                <Mail className="h-3.5 w-3.5" /> {m.email}
              </a>
              {m.phone && (
                <>
                  <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-1 text-accent hover:underline">
                    <Phone className="h-3.5 w-3.5" /> {m.phone}
                  </a>
                  <a href={`https://wa.me/${m.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-accent hover:underline">
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {busy === m.id && <Loader2 className="h-4 w-4 animate-spin text-text-muted" />}
              {m.status === "new" && (
                <button type="button" onClick={() => setStatus(m.id, "read")} className="rounded-lg border border-border px-3 py-1 text-xs font-medium text-text-secondary">
                  Mark read
                </button>
              )}
              {m.status !== "resolved" && (
                <button type="button" onClick={() => setStatus(m.id, "resolved")} className="rounded-lg border border-accent px-3 py-1 text-xs font-medium text-accent">
                  Mark resolved
                </button>
              )}
              {m.status === "resolved" && (
                <button type="button" onClick={() => setStatus(m.id, "new")} className="rounded-lg border border-border px-3 py-1 text-xs font-medium text-text-secondary">
                  Reopen
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  );
}
