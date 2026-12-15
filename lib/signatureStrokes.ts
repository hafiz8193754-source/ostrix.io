// Pure helpers for the doctor's signature pad: stroke geometry, smoothing, PNG checks.
// No DOM here so the logic is unit-testable and shared with the server-side PNG validation.

// Points are stored in units of the pad's WIDTH (x and y both), so a signature keeps its
// shape when the pad is resized, rotated, or shown in the bigger full-width pad.
export interface SigPoint {
  x: number;
  y: number;
}
export type Stroke = SigPoint[];

// Pen thickness as a share of pad width (about 2.6px on a 320px pad).
export const LINE_NORM = 2.6 / 320;
export const INK = "#0F172A";
export const MIN_INK_EXTENT = 0.03; // a stray tap is not a signature

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function inkBounds(strokes: Stroke[]): Bounds | null {
  let b: Bounds | null = null;
  for (const s of strokes) {
    for (const p of s) {
      if (!b) b = { minX: p.x, minY: p.y, maxX: p.x, maxY: p.y };
      else {
        if (p.x < b.minX) b.minX = p.x;
        if (p.y < b.minY) b.minY = p.y;
        if (p.x > b.maxX) b.maxX = p.x;
        if (p.y > b.maxY) b.maxY = p.y;
      }
    }
  }
  return b;
}

export function hasMeaningfulInk(strokes: Stroke[]): boolean {
  const b = inkBounds(strokes);
  if (!b) return false;
  return Math.hypot(b.maxX - b.minX, b.maxY - b.minY) >= MIN_INK_EXTENT;
}

export function removeLastStroke(strokes: Stroke[]): Stroke[] {
  return strokes.slice(0, -1);
}

export interface ExportSize {
  scale: number; // normalised units -> output pixels
  width: number;
  height: number;
  offsetX: number; // normalised offset to subtract
  offsetY: number;
  lineWidth: number; // output pixels
}

// The PNG is cropped to the ink (plus a margin) and capped in size, so the stored
// signature looks the same whichever device or pad size it was drawn on.
export function exportSize(b: Bounds, maxW = 640, maxH = 240): ExportSize {
  const margin = 0.02;
  const bw = b.maxX - b.minX;
  const bh = b.maxY - b.minY;
  const ew = Math.max(bw, 0.05);
  const eh = Math.max(bh, 0.05);
  const w = ew + margin * 2;
  const h = eh + margin * 2;
  const scale = Math.min(maxW / w, maxH / h);
  return {
    scale,
    width: Math.max(1, Math.ceil(w * scale)),
    height: Math.max(1, Math.ceil(h * scale)),
    offsetX: b.minX - (ew - bw) / 2 - margin,
    offsetY: b.minY - (eh - bh) / 2 - margin,
    lineWidth: Math.max(2, LINE_NORM * scale),
  };
}

type Ctx2D = Pick<CanvasRenderingContext2D, "beginPath" | "moveTo" | "lineTo" | "quadraticCurveTo" | "stroke" | "arc" | "fill" | "lineWidth" | "lineCap" | "lineJoin" | "strokeStyle" | "fillStyle">;

// Smooth strokes: quadratic curves through the midpoints of consecutive points.
export function drawStrokes(ctx: Ctx2D, strokes: Stroke[], scale: number, lineWidth: number, offsetX = 0, offsetY = 0) {
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  const X = (p: SigPoint) => (p.x - offsetX) * scale;
  const Y = (p: SigPoint) => (p.y - offsetY) * scale;
  for (const s of strokes) {
    if (s.length === 0) continue;
    if (s.length < 3) {
      const a = s[0];
      const z = s[s.length - 1];
      if (s.length === 1 || (a.x === z.x && a.y === z.y)) {
        ctx.beginPath();
        ctx.arc(X(a), Y(a), lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(X(a), Y(a));
        ctx.lineTo(X(z), Y(z));
        ctx.stroke();
      }
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(X(s[0]), Y(s[0]));
    for (let i = 1; i < s.length - 1; i++) {
      const mx = (X(s[i]) + X(s[i + 1])) / 2;
      const my = (Y(s[i]) + Y(s[i + 1])) / 2;
      ctx.quadraticCurveTo(X(s[i]), Y(s[i]), mx, my);
    }
    const last = s[s.length - 1];
    ctx.lineTo(X(last), Y(last));
    ctx.stroke();
  }
}

export const MAX_SIGNATURE_BYTES = 600_000;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function isPngBytes(b: Uint8Array): boolean {
  return b.length > PNG_MAGIC.length && PNG_MAGIC.every((v, i) => b[i] === v);
}

// Returns the decoded PNG bytes, or null when the string is not a sane PNG data URL.
export function pngDataUrlToBytes(dataUrl: string | null | undefined): Uint8Array | null {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec((dataUrl || "").trim());
  if (!m) return null;
  let bin: string;
  try {
    bin = atob(m[1]);
  } catch {
    return null;
  }
  if (bin.length < 100 || bin.length > MAX_SIGNATURE_BYTES) return null;
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return isPngBytes(out) ? out : null;
}
