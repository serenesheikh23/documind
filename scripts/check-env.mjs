import pg from "pg";

const { DATABASE_URL, GEMINI_API_KEY } = process.env;
if (!DATABASE_URL || !GEMINI_API_KEY) {
  console.error("Missing DATABASE_URL or GEMINI_API_KEY in .env.local");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: DATABASE_URL });
try {
  const ext = await pool.query("select extname from pg_extension where extname = 'vector'");
  console.log("pgvector installed:", ext.rowCount === 1);
  const tables = await pool.query(
    "select table_name from information_schema.tables where table_schema = 'public' order by 1"
  );
  console.log("tables:", tables.rows.map((r) => r.table_name).join(", "));
} finally {
  await pool.end();
}

const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
  headers: { "x-goog-api-key": GEMINI_API_KEY },
});
console.log("Gemini key status:", res.status);
if (res.ok) {
  const data = await res.json();
  const embed = data.models.filter((m) => m.supportedGenerationMethods?.includes("embedContent")).map((m) => m.name);
  const gen = data.models.filter((m) => m.supportedGenerationMethods?.includes("generateContent")).map((m) => m.name);
  console.log("embedding models:", embed.join(", "));
  console.log("generation models (first 8):", gen.slice(0, 8).join(", "));
}