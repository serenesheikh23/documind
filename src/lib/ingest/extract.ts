import { extractText as extractPdfText, getDocumentProxy } from "unpdf";

export async function extractText(
  buffer: Uint8Array,
  mimeType: string,
  filename: string,
): Promise<string> {
  const name = filename.toLowerCase();
  const isPdf = mimeType === "application/pdf" || name.endsWith(".pdf");
  const isText =
    mimeType === "text/plain" ||
    mimeType === "text/markdown" ||
    mimeType === "text/x-markdown" ||
    name.endsWith(".txt") ||
    name.endsWith(".md");

  if (isPdf) {
    const pdf = await getDocumentProxy(buffer);
    const { text } = await extractPdfText(pdf, { mergePages: true });
    return text;
  }
  if (isText) {
    return new TextDecoder("utf-8").decode(buffer);
  }
  throw new Error("Unsupported file type");
}
