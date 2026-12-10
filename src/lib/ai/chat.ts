import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";
import { query } from "@/lib/db";
import { embedQuery } from "@/lib/ai/embeddings";
import { buildPrompt, mapCitations, NOT_FOUND_MESSAGE, type SourceChunk } from "@/lib/ai/prompt";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

export async function answerQuestion(params: {
  userId: string;
  question: string;
  documentId?: string;
}) {
  const { userId, question, documentId } = params;

  // 1. Embed the question
  const queryVector = await embedQuery(question);
  const vectorStr = `[${queryVector.join(",")}]`;

  // 2. Retrieve top-k chunks
  const sources = await query<SourceChunk>(
    `SELECT c.id, c.content, c.chunk_index, d.title, 1 - (c.embedding <=> $1::vector) AS score
     FROM chunks c
     JOIN documents d ON d.id = c.document_id
     WHERE c.user_id = $2
     AND ($3::uuid IS NULL OR c.document_id = $3)
     ORDER BY c.embedding <=> $1::vector
     LIMIT 5`,
    [vectorStr, userId, documentId || null],
  );

  // 3. Handle no results (or below threshold)
  // Note: We skip the threshold for now, but you can add `WHERE score > 0.5` later.
  if (sources.length === 0) {
    return { answer: NOT_FOUND_MESSAGE, citations: [] };
  }

  // 4. Build prompt and call LLM
  const { systemInstruction, prompt } = buildPrompt(question, sources);

  const response = await ai.models.generateContent({
    model: env.GEMINI_CHAT_MODEL,
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.1, // Keep it factual
    },
  });

  const answer = response.text ?? NOT_FOUND_MESSAGE;

  // 5. Map citations
  const citations = mapCitations(answer, sources);

  return { answer, citations };
}
