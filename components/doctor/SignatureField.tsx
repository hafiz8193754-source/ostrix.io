"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Maximize2, PenLine, Redo2, Undo2, Eraser, X } from "lucide-react";
import { SignaturePad, type SignaturePadHandle } from "@/components/doctor/SignaturePad";

export interface SignatureChoice {
  signature_data?: string;
  use_saved_signature?: boolean;
  save_signature?: boolean;
}

export interface SignatureFieldHandle {
  // What to send with the approval, or null when the doctor has not signed yet.
  resolve: () => SignatureChoice | null;
}

interface SignatureFieldProps {
  accessToken: string;
  hasSavedSignature: boolean;
  onChange?: () => void;
}

// Full-screen pad for small phones: the whole width and most of the height.
function BigPad({ onDone, onCancel }: { onDone: (dataUrl: string) => void; onCancel: () => void }) {
  const padRef = useRef<SignaturePadHandle>(null);
  const [has, setHas] = useState(false);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Signature pad" data-testid="sig-big" className="fixed inset-0 z-[80] flex flex-col gap-3 bg-bg-base p-3" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))", paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 font-display text-base font-bold text-text-primary">
          <PenLine className="h-4 w-4 text-accent" /> Sign here
        </p>
        <button type="button" onClick={onCancel} aria-label="Close" className="rounded-full p-2 text-text-secondary hover:bg-bg-elevated">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="min-h-0 flex-1">
        <SignaturePad ref={padRef} fill startActive showControls={false} onChange={setHas} />
      </div>
      <p className="text-center text-xs text-text-muted">Tip: turn your phone sideways for more room.</p>
      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={() => padRef.current?.undo()} disabled={!has} className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-bg-surface py-2.5 text-sm font-medium text-text-primary disabled:opacity-40">
          <Undo2 className="h-4 w-4" /> Undo
        </button>
        <button type="button" onClick={() => padRef.current?.clear()} disabled={!has} className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-bg-surface py-2.5 text-sm font-medium text-text-primary disabled:opacity-40">
          <Eraser className="h-4 w-4" /> Clear
        </button>
        <button
          type="button"
          data-testid="sig-big-done"
          disabled={!has}
          onClick={() => {
            const d = padRef.current?.getDataUrl();
            if (d) onDone(d);
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-accent py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-40"
        >
          <Check className="h-4 w-4" /> Done
        </button>
      </div>
    </div>,
    document.body
  );
}

export const SignatureField = forwardRef<SignatureFieldHandle, SignatureFieldProps>(function SignatureField({ accessToken, hasSavedSignature, onChange }, ref) {
  const [mode, setMode] = useState<"saved" | "draw">(hasSavedSignature ? "saved" : "draw");
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [savedFailed, setSavedFailed] = useState(false);
  const [saveForLater, setSaveForLater] = useState(!hasSavedSignature);
  const [bigOpen, setBigOpen] = useState(false);
  const [bigImage, setBigImage] = useState<string | null>(null);
  const padRef = useRef<SignaturePadHandle>(null);

  useEffect(() => {
    if (!hasSavedSignature) return;
    let cancelled = false;
    // The saved signature is private; the server hands out a short-lived signed link.
    fetch("/api/doctor/signature", { headers: { authorization: `Bearer ${accessToken}` }, cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d?.signed_url) setSavedUrl(d.signed_url);
        else {
          setSavedFailed(true);
          setMode("draw");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setSavedFailed(true);
        setMode("draw");
      });
    return () => {
      cancelled = true;
    };
  }, [hasSavedSignature, accessToken]);

  useImperativeHandle(
    ref,
    () => ({
      resolve: () => {
        if (mode === "saved" && hasSavedSignature && !savedFailed) return { use_saved_signature: true };
        const data = bigImage || padRef.current?.getDataUrl() || null;
        if (!data) return null;
        return { signature_data: data, save_signature: saveForLater };
      },
    }),
    [mode, hasSavedSignature, savedFailed, bigImage, saveForLater]
  );

  return (
    <div data-testid="signature-field">
      <p className="mb-1 text-xs text-text-secondary">Signature</p>
      {hasSavedSignature && mode === "saved" ? (
        <div className="flex flex-col gap-2">
          {savedUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img data-testid="sig-saved-img" src={savedUrl} alt="Your saved signature" className="h-[120px] w-full max-w-[320px] rounded-xl border border-border bg-white object-contain" />
          ) : (
            <div className="flex h-[120px] w-full max-w-[320px] items-center justify-center rounded-xl border border-border bg-white text-xs text-text-muted">Loading…</div>
          )}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="flex items-center gap-1 font-medium text-accent">
              <Check className="h-3.5 w-3.5" /> Using my saved signature
            </span>
            <button type="button" data-testid="sig-redraw" onClick={() => { setMode("draw"); setSaveForLater(false); onChange?.(); }} className="flex items-center gap-1 text-text-secondary underline hover:text-text-primary">
              <Redo2 className="h-3.5 w-3.5" /> Draw a new one
            </button>
          </div>
        </div>
      ) : bigImage ? (
        <div className="flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-testid="sig-big-preview" src={bigImage} alt="Your signature" className="h-[120px] w-full max-w-[320px] rounded-xl border border-border bg-white object-contain" />
          <button type="button" onClick={() => { setBigImage(null); setBigOpen(true); onChange?.(); }} className="flex w-fit items-center gap-1 text-xs text-text-secondary underline hover:text-text-primary">
            <Redo2 className="h-3.5 w-3.5" /> Sign again
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <SignaturePad ref={padRef} onChange={() => onChange?.()} />
          <button type="button" data-testid="sig-open-big" onClick={() => setBigOpen(true)} className="flex w-fit items-center gap-1.5 rounded-lg border border-border bg-bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:border-accent sm:hidden">
            <Maximize2 className="h-3.5 w-3.5 text-accent" /> Open bigger pad
          </button>
          {hasSavedSignature && !savedFailed && (
            <button type="button" onClick={() => { setMode("saved"); onChange?.(); }} className="w-fit text-xs text-text-secondary underline hover:text-text-primary">
              Use my saved signature instead
            </button>
          )}
        </div>
      )}
      {mode === "draw" && (
        <label className="mt-2 flex items-center gap-1.5 text-xs text-text-secondary">
          <input data-testid="sig-save" type="checkbox" checked={saveForLater} onChange={(e) => setSaveForLater(e.target.checked)} className="accent-accent" />
          {hasSavedSignature ? "Replace my saved signature with this one" : "Save as my signature (use it on future prescriptions)"}
        </label>
      )}
      {bigOpen && (
        <BigPad
          onCancel={() => setBigOpen(false)}
          onDone={(d) => {
            setBigImage(d);
            setBigOpen(false);
            onChange?.();
          }}
        />
      )}
    </div>
  );
});
