import { NextResponse } from "next/server";
import { withApi } from "@/lib/api";
import { TtsRequestSchema } from "@/lib/features/tts/schemas";
import { generateSpeech } from "@/lib/gemini";
import { LANGUAGE_PROMPT_NAMES } from "@/lib/language";
import { speechRateLimiter } from "@/lib/rateLimit";
import { toWav } from "@/lib/speech";

/** POST /api/tts — Gemini text-to-speech for languages the browser can't voice. Returns audio/wav. */
export const POST = withApi(
  TtsRequestSchema,
  async (body) => {
    const speech = await generateSpeech(body.text, LANGUAGE_PROMPT_NAMES[body.language]);
    const wav = toWav(speech.audio, speech.mimeType);
    return new NextResponse(Buffer.from(wav), {
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "private, max-age=3600",
      },
    });
  },
  { rateLimiter: speechRateLimiter }
);
