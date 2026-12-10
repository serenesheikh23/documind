import crypto from "node:crypto";
import { query, pool } from "@/lib/db";
import { chunkText } from "@/lib/ingest/chunk";
import { extractText } from "@/lib/ingest/extract";
import { embedDocuments } from "@/lib/ai/embeddings";

export type IngestResult =
  | { status: "ready"; documentId: string }
  | { status: "failed"; documentId: string; error: string };

const MIN_CHARS = 20;

export async function ingestDocument(params: {
  userId: string;
  filename: string;
  mimeType: string;
  buffer: Uint8Array;
}): Promise<IngestResult> {
  const { userId, filename, mimeType, buffer } = params;

  let rawText = "";
  let extractError: string | null = null;
  try {
    rawText = await extractText(buffer, mimeType, filename);
  } catch (err) {
    extractError = (err as Error).message;
  }

  const trimmed = rawText.trim();
  const hash = crypto
    .createHash("sha256")
    .update(trimmed || `err:${extractError ?? ""}`)
    .digest("hex");

  if (extractError || trimmed.length < MIN_CHARS) {
    const msg = extractError
      ? `Could not read file: ${extractError}`
      : "No readable text found (scanned PDFs are not supported)";
    const rows = await query<{ id: string }>(
      `insert into documents (user_id, title, content_hash, char_count, status, error_message)
       values ($1, $2, $3, $4, 'failed', $5)
       on conflict (user_id, content_hash) do update
         set status = 'failed', error_message = excluded.error_message
       returning id`,
      [userId, filename, hash, trimmed.length, msg.slice(0, 500)],
    );
    return { status: "failed", documentId: rows[0].id, error: msg };
  }

  const existing = await query<{ id: string; status: string }>(
    `select id, status from documents where user_id = $1 and content_hash = $2`,
    [userId, hash],
  );
  if (existing[0]?.status === "ready") {
    return { status: "ready", documentId: existing[0].id };
  }

  const docRows = await query<{ id: string }>(
    `insert into documents (user_id, title, content_hash, char_count, status)
     values ($1, $2, $3, $4, 'processing')
     on conflict (user_id, content_hash) do update
       set status = 'processing', error_message = null, title = excluded.title
     returning id`,
    [userId, filename, hash, trimmed.length],
  );
  const documentId = docRows[0].id;

  try {
    const chunks = chunkText(trimmed);
    if (!chunks.length) throw new Error("No chunks produced");

    const embeddings = await embedDocuments(chunks.map((c) => c.content));

    const client = await pool.connect();
    try {
      await client.query("begin");
      await client.query(`delete from chunks where document_id = $1`, [documentId]);
      for (let i = 0; i < chunks.length; i++) {
        const vec = `[${embeddings[i].join(",")}]`;
        await client.query(
          `insert into chunks (document_id, user_id, chunk_index, content, embedding)
           values ($1, $2, $3, $4, $5::vector)`,
          [documentId, userId, chunks[i].index, chunks[i].content, vec],
        );
      }
      await client.query(
        `update documents set status = 'ready', error_message = null where id = $1`,
        [documentId],
      );
      await client.query("commit");
    } catch (err) {
      await client.query("rollback");
      throw err;
    } finally {
      client.release();
    }

    return { status: "ready", documentId };
  } catch (err) {
    const msg = (err as Error).message.slice(0, 500);
    await query(
      `update documents set status = 'failed', error_message = $1 where id = $2`,
      [msg, documentId],
    );
    return { status: "failed", documentId, error: msg };
  }
}
