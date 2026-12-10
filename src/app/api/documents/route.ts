import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { query } from "@/lib/db";
import { ingestDocument } from "@/lib/ingest/process";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/x-markdown",
]);

export async function GET() {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }

  const documents = await query(
    `select id, title, status, error_message, char_count, created_at
     from documents where user_id = $1 order by created_at desc`,
    [user.id],
  );
  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }

  let form: FormData;
  try { form = await req.formData(); }
  catch { return NextResponse.json({ error: "Invalid form data" }, { status: 400 }); }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field" }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "Empty file" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
  }

  const name = file.name || "upload";
  const lower = name.toLowerCase();
  const mime = file.type || "";
  const looksAllowed =
    ALLOWED_MIME.has(mime) ||
    lower.endsWith(".pdf") || lower.endsWith(".txt") || lower.endsWith(".md");
  if (!looksAllowed) {
    return NextResponse.json(
      { error: "Unsupported type. Use PDF, TXT, or MD." },
      { status: 400 },
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const result = await ingestDocument({
    userId: user.id,
    filename: name,
    mimeType: mime,
    buffer,
  });

  if (result.status === "ready") {
    return NextResponse.json({ id: result.documentId, status: "ready" });
  }
  return NextResponse.json(
    { id: result.documentId, status: "failed", error: result.error },
    { status: 422 },
  );
}
