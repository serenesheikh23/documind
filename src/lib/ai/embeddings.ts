import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
const BATCH_SIZE = 20;

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try { return await fn(); }
    catch (err) {
      last = err;
      await new Promise((r) => setTimeout(r, 500 * 2 ** i));
    }
  }
  throw last;
}

export async function embedDocuments(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await withRetry(() =>
      ai.models.embedContent({
        model: env.GEMINI_EMBED_MODEL,
        contents: batch,
        config: {
          outputDimensionality: env.EMBED_DIMENSIONS,
          taskType: "RETRIEVAL_DOCUMENT",
        },
      }),
    );
    const embeddings = response.embeddings ?? [];
    if (embeddings.length !== batch.length) {
      throw new Error("Embedding count mismatch");
    }
    for (const e of embeddings) {
      if (!e.values) throw new Error("Missing embedding values");
      out.push(e.values);
    }
  }
  return out;
}

export async function embedQuery(text: string): Promise<number[]> {
  const response = await withRetry(() =>
    ai.models.embedContent({
      model: env.GEMINI_EMBED_MODEL,
      contents: [text],
      config: {
        outputDimensionality: env.EMBED_DIMENSIONS,
        taskType: "RETRIEVAL_QUERY",
      },
    }),
  );
  const values = response.embeddings?.[0]?.values;
  if (!values) throw new Error("Missing query embedding");
  return values;
}
