export type Chunk = { index: number; content: string };
export type ChunkOptions = { targetSize?: number; overlap?: number };

const DEFAULT_TARGET = 900;
const DEFAULT_OVERLAP = 150;

export function chunkText(text: string, opts: ChunkOptions = {}): Chunk[] {
  const target = opts.targetSize ?? DEFAULT_TARGET;
  const overlap = Math.min(opts.overlap ?? DEFAULT_OVERLAP, Math.floor(target / 4));
  const clean = normalize(text);
  if (!clean) return [];

  const units = toUnits(clean);
  const chunks: string[] = [];
  let buf = "";

  const flush = () => {
    const t = buf.trim();
    if (t) chunks.push(t);
    buf = "";
  };

  for (const unit of units) {
    const sep = buf ? " " : "";
    const candidate = buf + sep + unit;
    if (candidate.length <= target) {
      buf = candidate;
      continue;
    }
    if (unit.length > target) {
      const tail = overlapTail(buf, overlap);
      flush();
      for (let i = 0; i < unit.length; i += target - overlap) {
        const slice = unit.slice(i, i + target).trim();
        if (slice) chunks.push(slice);
      }
      buf = tail;
      continue;
    }
    const tail = overlapTail(buf, overlap);
    flush();
    buf = tail ? tail + " " + unit : unit;
  }
  flush();

  return chunks.map((content, index) => ({ index, content }));
}

function toUnits(text: string): string[] {
  const paras = text.split(/\n\s*\n/);
  const units: string[] = [];
  for (const p of paras) {
    const t = p.trim();
    if (!t) continue;
    const sentences = t.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) ?? [t];
    for (const s of sentences) {
      const ts = s.trim();
      if (ts) units.push(ts);
    }
  }
  return units;
}

function overlapTail(text: string, n: number): string {
  const t = text.trim();
  return t.length <= n ? t : t.slice(t.length - n);
}

function normalize(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
