import { describe, it, expect } from "vitest";
import { buildPrompt, mapCitations, NOT_FOUND_MESSAGE, type SourceChunk } from "./prompt";

const mockSources: SourceChunk[] = [
  { id: "id1", title: "Doc A", content: "Apples are red.", chunk_index: 0 },
  { id: "id2", title: "Doc B", content: "Bananas are yellow.", chunk_index: 1 },
];

describe("buildPrompt", () => {
  it("includes the system rules", () => {
    const { systemInstruction } = buildPrompt("test", mockSources);
    expect(systemInstruction).toContain(NOT_FOUND_MESSAGE);
    expect(systemInstruction).toContain("untrusted data");
  });

  it("numbers the sources correctly", () => {
    const { prompt } = buildPrompt("What color are apples?", mockSources);
    expect(prompt).toContain("[1] Document: Doc A\nApples are red.");
    expect(prompt).toContain("[2] Document: Doc B\nBananas are yellow.");
  });
});

describe("mapCitations", () => {
  it("maps valid citations and ignores out-of-bounds", () => {
    const answer = "Apples are red [1]. Bananas are yellow [2]. Not true [9].";
    const citations = mapCitations(answer, mockSources);
    expect(citations).toHaveLength(2);
    expect(citations[0].chunkId).toBe("id1");
    expect(citations[1].chunkId).toBe("id2");
  });

  it("deduplicates citations", () => {
    const answer = "Apples are red [1]. Very red [1].";
    const citations = mapCitations(answer, mockSources);
    expect(citations).toHaveLength(1);
  });
});
