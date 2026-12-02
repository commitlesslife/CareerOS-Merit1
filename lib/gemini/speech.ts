import "server-only";
import { runWithModelFallback } from "@/lib/ai-helpers";
import { CALL_TIMEOUT_MS, getGeminiApiKey, getSpeechModelChain, speechModelHealth } from "./client";

export interface GeneratedSpeech {
  audio: Uint8Array;
  mimeType: string;
}

/** The subset of the REST generateContent response that carries TTS audio. */
interface SpeechResponseBody {
  candidates?: {
    content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] };
  }[];
}

/** One TTS request: the words to speak, their language, and which model and key to use. */
interface SpeechRequest {
  model: string;
  apiKey: string;
  text: string;
  languageCode: string;
}

/** Builds the REST body. Only the words go in the content: any instruction there would be read aloud. */
function speechBody(text: string, languageCode: string): string {
  return JSON.stringify({
    contents: [{ parts: [{ text }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        languageCode,
        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
      },
    },
  });
}

/** Pulls the first inline audio part out of a TTS response. */
export function extractSpeech(json: SpeechResponseBody): GeneratedSpeech {
  const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!inline?.data) throw new Error("TTS model returned no audio");
  return {
    audio: Uint8Array.from(Buffer.from(inline.data, "base64")),
    mimeType: inline.mimeType ?? "audio/wav",
  };
}

/** Calls one TTS model over REST; the SDK's speechConfig mapping is rejected by the TTS models. */
async function requestSpeech(req: SpeechRequest): Promise<GeneratedSpeech> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(req.model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": req.apiKey },
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      body: speechBody(req.text, req.languageCode),
    }
  );
  if (!res.ok) {
    // Shape matches what classifyAIError inspects (status + message).
    throw Object.assign(new Error(`TTS request failed with status ${res.status}`), {
      status: res.status,
    });
  }
  return extractSpeech((await res.json()) as SpeechResponseBody);
}

/**
 * Generates natural speech with a Gemini TTS model. Used when the browser has
 * no voice for the language (common for Telugu and Hindi on desktop).
 */
export async function generateSpeech(text: string, languageCode: string): Promise<GeneratedSpeech> {
  const apiKey = getGeminiApiKey();
  return runWithModelFallback({
    health: speechModelHealth,
    models: getSpeechModelChain(),
    call: (model) => requestSpeech({ model, apiKey, text, languageCode }),
  });
}
