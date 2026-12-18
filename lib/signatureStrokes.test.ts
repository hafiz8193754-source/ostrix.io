import { describe, expect, it } from "vitest";
import { drawStrokes, exportSize, hasMeaningfulInk, inkBounds, isPngBytes, pngDataUrlToBytes, removeLastStroke, type Stroke } from "./signatureStrokes";

const wave: Stroke = Array.from({ length: 30 }, (_, i) => ({ x: 0.1 + i * 0.02, y: 0.15 + Math.sin(i / 3) * 0.05 }));
const dot: Stroke = [{ x: 0.5, y: 0.2 }];

// 1x1 transparent PNG padded so it passes the minimum-size sanity check.
function pngDataUrl(extra = 120): string {
  const head = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const bytes = new Uint8Array(head.length + extra).fill(7);
  head.forEach((v, i) => (bytes[i] = v));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return "data:image/png;base64," + btoa(bin);
}

describe("signature strokes", () => {
  it("computes ink bounds and ignores empty input", () => {
    expect(inkBounds([])).toBeNull();
    const b = inkBounds([wave, dot])!;
    expect(b.minX).toBeCloseTo(0.1);
    expect(b.maxX).toBeCloseTo(0.68);
  });

  it("a stray tap is not a signature, a real stroke is", () => {
    expect(hasMeaningfulInk([])).toBe(false);
    expect(hasMeaningfulInk([dot])).toBe(false);
    expect(hasMeaningfulInk([wave])).toBe(true);
  });

  it("undo removes only the last stroke", () => {
    const s = [wave, dot];
    expect(removeLastStroke(s)).toEqual([wave]);
    expect(removeLastStroke([])).toEqual([]);
    expect(s).toHaveLength(2);
  });

  it("export is cropped to the ink and capped in size", () => {
    const e = exportSize(inkBounds([wave])!);
    expect(e.width).toBeLessThanOrEqual(640);
    expect(e.height).toBeLessThanOrEqual(240);
    expect(e.width).toBeGreaterThan(e.height);
    expect(e.lineWidth).toBeGreaterThanOrEqual(2);
    const tiny = exportSize({ minX: 0.5, minY: 0.5, maxX: 0.5, maxY: 0.5 });
    expect(tiny.width).toBeGreaterThan(0);
  });

  it("draws smooth curves through the points", () => {
    const calls: string[] = [];
    const ctx: any = new Proxy({}, { get: (_t, k: string) => (typeof k === "string" ? (...a: unknown[]) => calls.push(k) : undefined), set: () => true });
    drawStrokes(ctx, [wave, dot], 300, 3);
    expect(calls).toContain("quadraticCurveTo");
    expect(calls).toContain("arc"); // the single-point stroke becomes a dot
  });
});

describe("signature PNG validation", () => {
  it("accepts a real PNG data URL", () => {
    const bytes = pngDataUrlToBytes(pngDataUrl());
    expect(bytes && isPngBytes(bytes)).toBe(true);
  });
  it("rejects other types, non-PNG bytes, tiny and huge payloads", () => {
    expect(pngDataUrlToBytes("")).toBeNull();
    expect(pngDataUrlToBytes(null)).toBeNull();
    expect(pngDataUrlToBytes(pngDataUrl().replace("image/png", "image/jpeg"))).toBeNull();
    expect(pngDataUrlToBytes("data:image/png;base64," + btoa("x".repeat(200)))).toBeNull();
    expect(pngDataUrlToBytes(pngDataUrl(10))).toBeNull();
    expect(pngDataUrlToBytes(pngDataUrl(700_000))).toBeNull();
    expect(pngDataUrlToBytes("data:image/png;base64,@@@")).toBeNull();
  });
});
