import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  GEMINI_API_KEY: z.string().min(10),
  GEMINI_EMBED_MODEL: z.string().min(1),
  GEMINI_CHAT_MODEL: z.string().min(1),
  EMBED_DIMENSIONS: z.coerce.number().int().positive().default(768),
});

export const env = schema.parse(process.env);
