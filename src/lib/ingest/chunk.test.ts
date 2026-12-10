import { describe, it, expect } from "vitest";
import { chunkText } from "./chunk";

describe("chunkText", () => {
  it("returns [] for empty or whitespace input", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   \n\n\t  ")).toEqual([]);
  });

  it("returns a single chunk for short text", () => {
    const out = chunkText("Hello world. This is short.");
    expect(out).toHaveLength(1);
    expect(out[0].index).toBe(0);
    expect(out[0].content).toContain("Hello world");
  });

  it("splits long text into ordered, bounded chunks", () => {
    const sentence = "The quick brown fox jumps over the lazy dog. ";
    const text = sentence.repeat(200);
    const out = chunkText(text, { targetSize: 200, overlap: 20 });
    expect(out.length).toBeGreaterThan(1);
    out.forEach((c, i) => expect(c.index).toBe(i));
    out.forEach((c) => {
      expect(c.content.length).toBeGreaterThan(0);
      expect(c.content.length).toBeLessThanOrEqual(220);
    });
  });

  it("preserves paragraph order", () => {
    const out = chunkText(
      "First paragraph.\n\nSecond paragraph.\n\nThird paragraph.",
    );
    expect(out.map((c) => c.content).join(" ")).toMatch(/First.*Second.*Third/);
  });

  it("shares overlap between consecutive chunks", () => {
    const text = Array.from({ length: 50 }, (_, i) => `Sentence number ${i}.`).join(" ");
    const out = chunkText(text, { targetSize: 100, overlap: 30 });
    expect(out.length).toBeGreaterThan(1);
    for (let i = 1; i < out.length; i++) {
      const prevTail = out[i - 1].content.slice(-15);
      expect(out[i].content).toContain(prevTail.slice(-8));
    }
  });
});
