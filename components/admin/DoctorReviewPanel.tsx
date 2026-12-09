"use client";

import { useState } from "react";
import { ExternalLink, CheckCircle2, HelpCircle, XCircle, Ban, Loader2 } from "lucide-react";

import { VERIFICATION_CHECKLIST_ITEMS } from "@/lib/verificationChecklist";
import { VerificationChecklist } from "./VerificationChecklist";
import type { Doctor } from "@/types";

interface DoctorReviewPanelProps {
  doctor: Doctor;
  accessToken: string;
  onReviewed: (doctor: Doctor) => void;
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 text-xs">
      <span className="w-28 shrink-0 text-text-muted">{label}</span>
      <span className="flex-1 text-text-primary">{value || "—"}</span>
    </div>
  );
}

type PendingAction = "request_info" | "reject" | "suspend" | null;

export function DoctorReviewPanel({ doctor, accessToken, onReviewed }: DoctorReviewPanelProps) {
  const [checked, setChecked] = useState<string[]>([]);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleChecklist(key: string) {
    setChecked((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]));
  }

  async function act(action: "approve" | "request_info" | "reject" | "suspend") {
    setError(null);
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = { action };
      if (action === "approve") body.checklist = checked;
      if (action === "request_info") body.note = note.trim();
      if (action === "reject" || action === "suspend") body.reason = note.trim();

      const res = await fetch(`/api/admin/doctors/${doctor.id}/verify`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed.");
      setNote("");
      setPendingAction(null);
      onReviewed(data.doctor);
    } catch (e) {
      setError((e as Error).message);
    }
    setSubmitting(false);
  }

  const allChecked = checked.length >= VERIFICATION_CHECKLIST_ITEMS.length;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Left — submitted data + documents */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-bg-elevated p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Submitted data</p>
          <SummaryRow label="Full name" value={doctor.full_name} />
          <SummaryRow label="Email" value={doctor.email || ""} />
          <SummaryRow label="PMDC number" value={doctor.pmdc_number} />
          <SummaryRow label="Degree" value={doctor.qualifications} />
          <SummaryRow label="Specialization" value={doctor.specialization.replace(/_/g, " ")} />
          <SummaryRow label="Account holder" value={doctor.payout?.account_holder_name || ""} />
          <SummaryRow label="Bank" value={doctor.payout?.bank_name || ""} />
          <SummaryRow label="Account number" value={doctor.payout?.account_number || ""} />
        </div>
      </div>

      {/* Right — checklist + actions */}
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-border bg-bg-surface shadow-card p-4">
          <p className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-text-muted">
            Verification checklist
            <a
              href="https://www.pmdc.pk/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] normal-case text-accent hover:underline"
            >
              Open the registry <ExternalLink className="h-3 w-3" />
            </a>
          </p>
          <VerificationChecklist checked={checked} onToggle={toggleChecklist} />
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        {pendingAction ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-bg-surface shadow-card p-4">
            <p className="text-xs font-medium text-text-primary">
              {pendingAction === "request_info" && "What's needed from the doctor?"}
              {pendingAction === "reject" && "Reason for rejection"}
              {pendingAction === "suspend" && "Reason for suspension"}
            </p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="resize-none rounded-lg border border-border bg-bg-elevated px-3 py-2 text-xs text-text-primary outline-none focus-visible:border-accent"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => act(pendingAction)}
                disabled={submitting || !note.trim()}
                className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Confirm
              </button>
              <button onClick={() => setPendingAction(null)} className="text-xs text-text-secondary hover:text-text-primary">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              onClick={() => act("approve")}
              disabled={!allChecked || submitting}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Approve
            </button>
            <button
              onClick={() => setPendingAction("request_info")}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              <HelpCircle className="h-3.5 w-3.5" /> Request more info
            </button>
            <button
              onClick={() => setPendingAction("reject")}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/40 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-500/5"
            >
              <XCircle className="h-3.5 w-3.5" /> Reject
            </button>
            {doctor.registration_status === "verified" && (
              <button
                onClick={() => setPendingAction("suspend")}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/40 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-500/5"
              >
                <Ban className="h-3.5 w-3.5" /> Suspend
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
