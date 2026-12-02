import { z } from "zod";
import { LanguageSchema } from "@/lib/schemas";
import { SPEECH_CHUNK_CHARS } from "@/lib/speech";

/** Request body for POST /api/tts — one sentence-aligned chunk at a time. */
export const TtsRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1)
    .max(SPEECH_CHUNK_CHARS * 2),
  language: LanguageSchema,
});

export type TtsRequest = z.infer<typeof TtsRequestSchema>;
