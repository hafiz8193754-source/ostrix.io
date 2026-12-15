"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import { Eraser, PenLine, Undo2 } from "lucide-react";
import { LINE_NORM, drawStrokes, exportSize, hasMeaningfulInk, inkBounds, removeLastStroke, type Stroke } from "@/lib/signatureStrokes";

export interface SignaturePadHandle {
  getDataUrl: () => string | null;
  clear: () => void;
  undo: () => void;
  hasInk: () => boolean;
}

interface SignaturePadProps {
  // Shape of the pad when it sizes itself from its width (default 8:3). Legacy width/height props still set it.
  width?: number;
  height?: number;
  // Fill the parent's height instead (used by the full-screen pad on phones).
  fill?: boolean;
  // Start ready to draw (no "tap to sign" step) - used inside the big pad.
  startActive?: boolean;
  onChange?: (hasInk: boolean) => void;
  showControls?: boolean;
}

// A small blue pen as the mouse cursor while signing (tip at bottom-left).
const PEN_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24' fill='none' stroke-linecap='round' stroke-linejoin='round'>" +
  "<path d='M3 21l1.6-5.2L16.8 3.6a2.1 2.1 0 013 3L7.6 18.8z' fill='%232563EB' stroke='white' stroke-width='3'/>" +
  "<path d='M3 21l1.6-5.2L16.8 3.6a2.1 2.1 0 013 3L7.6 18.8z' fill='%232563EB' stroke='%231D4ED8' stroke-width='1.4'/></svg>";
const PEN_CURSOR = `url("data:image/svg+xml;utf8,${PEN_SVG}") 3 26, crosshair`;

// Plain pointer-events canvas, no drawing library. Strokes are kept as points (in units of the pad width),
// so the canvas can be redrawn sharp at any size / devicePixelRatio, undo works, and the PNG is cropped to the ink.
export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(function SignaturePad(
  { width = 320, height = 120, fill = false, startActive = false, onChange, showControls = true },
  ref
) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const penRef = useRef<HTMLDivElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentRef = useRef<Stroke | null>(null);
  const activePointer = useRef<number | null>(null);
  const rafRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [active, setActive] = useState(startActive);
  const [inked, setInked] = useState(false);
  const [touchLike, setTouchLike] = useState(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
    const cssW = canvas.getBoundingClientRect().width;
    drawStrokes(ctx, strokesRef.current, cssW * dpr, Math.max(1.6 * dpr, LINE_NORM * cssW * dpr));
  }, []);

  const schedule = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      redraw();
    });
  }, [redraw]);

  // Keep the bitmap at (CSS size x devicePixelRatio) so lines stay sharp on phones and retina screens.
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    window.addEventListener("orientationchange", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", fit);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [redraw]);

  const refreshInk = useCallback(() => {
    const has = hasMeaningfulInk(strokesRef.current);
    setInked(has);
    onChangeRef.current?.(has);
  }, []);

  function toPoint(e: { clientX: number; clientY: number }) {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width };
  }

  function movePenHint(e: { clientX: number; clientY: number; pointerType: string }, show: boolean) {
    const el = penRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    if (!show || e.pointerType !== "touch") {
      el.style.opacity = "0";
      return;
    }
    const r = wrap.getBoundingClientRect();
    el.style.transform = `translate(${e.clientX - r.left + 10}px, ${e.clientY - r.top - 38}px)`;
    el.style.opacity = "1";
  }

  function begin(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();
    setTouchLike(e.pointerType !== "mouse");
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    activePointer.current = e.pointerId;
    currentRef.current = [toPoint(e)];
    strokesRef.current = [...strokesRef.current, currentRef.current];
    movePenHint(e, true);
    schedule();
  }

  function onCanvasDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!active) setActive(true);
    begin(e);
  }

  function onMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const cur = currentRef.current;
    if (!cur || activePointer.current !== e.pointerId) return;
    const native = e.nativeEvent as PointerEvent;
    const events = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
    for (const ev of events.length ? events : [native]) cur.push(toPoint(ev));
    movePenHint(e, true);
    schedule();
  }

  function finish(e: React.PointerEvent<HTMLCanvasElement>) {
    if (activePointer.current !== e.pointerId) return;
    activePointer.current = null;
    currentRef.current = null;
    movePenHint(e, false);
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    schedule();
    refreshInk();
  }

  const clear = useCallback(() => {
    strokesRef.current = [];
    currentRef.current = null;
    redraw();
    refreshInk();
  }, [redraw, refreshInk]);

  const undo = useCallback(() => {
    strokesRef.current = removeLastStroke(strokesRef.current);
    redraw();
    refreshInk();
  }, [redraw, refreshInk]);

  useImperativeHandle(
    ref,
    () => ({
      clear,
      undo,
      hasInk: () => hasMeaningfulInk(strokesRef.current),
      // PNG, transparent background, cropped to the ink and capped at 640x240.
      getDataUrl: () => {
        const strokes = strokesRef.current;
        if (!hasMeaningfulInk(strokes)) return null;
        const b = inkBounds(strokes)!;
        const size = exportSize(b);
        const out = document.createElement("canvas");
        out.width = size.width;
        out.height = size.height;
        const ctx = out.getContext("2d");
        if (!ctx) return null;
        drawStrokes(ctx, strokes, size.scale, size.lineWidth, size.offsetX, size.offsetY);
        return out.toDataURL("image/png");
      },
    }),
    [clear, undo]
  );

  const sizeStyle: React.CSSProperties = fill ? { height: "100%", width: "100%" } : { width: "100%", aspectRatio: `${width} / ${height}` };

  return (
    <div className={fill ? "flex h-full min-h-0 flex-col gap-2" : "flex flex-col gap-1.5"}>
      <div
        ref={wrapRef}
        className={`relative overflow-hidden rounded-xl bg-white ${fill ? "min-h-0 flex-1" : ""}`}
        style={{
          ...(fill ? {} : sizeStyle),
          border: active ? "1.5px solid var(--accent)" : "1.5px dashed var(--accent)",
          boxShadow: active ? "0 0 0 3px var(--accent-glow)" : undefined,
          maxWidth: fill ? undefined : 560,
        }}
      >
        <canvas
          ref={canvasRef}
          data-testid="signature-pad"
          data-active={active ? "true" : "false"}
          aria-label="Signature drawing area"
          onPointerDown={onCanvasDown}
          onPointerMove={onMove}
          onPointerUp={finish}
          onPointerCancel={finish}
          onContextMenu={(e) => e.preventDefault()}
          className="block touch-none select-none"
          style={{ width: "100%", height: "100%", touchAction: "none", cursor: active ? PEN_CURSOR : "pointer", WebkitUserSelect: "none", WebkitTouchCallout: "none" } as React.CSSProperties}
        />
        {!active && (
          <button
            type="button"
            data-testid="sig-trigger"
            onPointerDown={(e) => {
              // First touch both opens the pad and starts the stroke, so no ink is lost.
              setActive(true);
              begin(e as unknown as React.PointerEvent<HTMLCanvasElement>);
            }}
            onClick={() => setActive(true)}
            aria-label="Tap to sign"
            className="absolute inset-0 flex touch-none flex-col items-center justify-center gap-1.5 text-sm font-medium text-accent"
            style={{ background: "var(--accent-soft)", touchAction: "none" }}
          >
            <PenLine className="h-6 w-6" />
            Click or tap here to sign
          </button>
        )}
        {active && !inked && (
          <div className="pointer-events-none absolute left-2.5 top-2 flex items-center gap-1.5 text-xs text-text-muted">
            <PenLine className="h-3.5 w-3.5 text-accent" />
            {touchLike ? "Draw with your finger or stylus" : "Draw your signature with the mouse"}
          </div>
        )}
        <div ref={penRef} aria-hidden className="pointer-events-none absolute left-0 top-0 opacity-0" style={{ willChange: "transform" }}>
          <PenLine className="h-6 w-6 text-accent drop-shadow" />
        </div>
      </div>
      {showControls && (
        <div className="flex items-center gap-3 text-xs">
          <button type="button" data-testid="sig-undo" onClick={undo} disabled={!inked} className="flex items-center gap-1 text-text-secondary hover:text-text-primary disabled:opacity-40">
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button type="button" data-testid="sig-clear" onClick={clear} disabled={!inked} className="flex items-center gap-1 text-text-secondary hover:text-text-primary disabled:opacity-40">
            <Eraser className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      )}
    </div>
  );
});
