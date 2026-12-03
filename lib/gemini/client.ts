import "server-only";
import { GoogleGenAI } from "@google/genai";
import { ModelHealth, UNTRUSTED_DATA_RULE } from "@/lib/ai-helpers";

const DEFAULT_MODEL_CHAIN =
  "gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash,gemini-3.8-flash";
const DEFAULT_TTS_CHAIN =
  "gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts,gemini-3.1-flash-tts-preview";

export interface GenerateOptions {
  systemInstruction?: string;
  useSearchGrounding?: boolean;
  model?: string;
  /** Files sent alongside the prompt, e.g. an uploaded resume PDF (base64). */
  attachments?: readonly GeminiAttachment[];
}

export interface GeminiAttachment {
  mimeType: string;
  data: string;
}

/** Per-call timeout so one stuck model cannot hold a request open. */
export const CALL_TIMEOUT_MS = 30_000;

/** Shared circuit breaker: overloaded models are skipped for 60s across requests. */
export const modelHealth = new ModelHealth(60_000);
/** Search grounding has its own quota, so it gets a separate breaker. */
export const groundedModelHealth = new ModelHealth(5 * 60_000);
/** Speech has its own models and quota, so it gets its own breaker. */
export const speechModelHealth = new ModelHealth(60_000);

/** Splits a comma-separated env value into trimmed, non-empty model ids. */
function parseModelList(raw: string): string[] {
  return raw
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
}

/** Ordered text-to-speech model chain (env GEMINI_TTS_MODELS). */
export function getSpeechModelChain(): string[] {
  return parseModelList(process.env.GEMINI_TTS_MODELS || DEFAULT_TTS_CHAIN);
}

/** Ordered text model chain (env GEMINI_MODELS), with GEMINI_MODEL forced to the front. */
export function getModelChain(): string[] {
  const rawList = parseModelList(process.env.GEMINI_MODELS || DEFAULT_MODEL_CHAIN);
  const override = process.env.GEMINI_MODEL?.trim();
  if (!override) return rawList.length > 0 ? rawList : [DEFAULT_MODEL_CHAIN.split(",")[0]];
  return [override, ...rawList.filter((m) => m !== override)];
}

/** Moves a caller-preferred model to the front of the chain without duplicating it. */
export function preferModel(chain: string[], preferred?: string): string[] {
  return preferred ? [preferred, ...chain.filter((m) => m !== preferred)] : chain;
}

/** Reads the API key lazily so builds and tests never need it. */
export function getGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in environment variables.");
  }
  return apiKey;
}

let cachedClient: { apiKey: string; client: GoogleGenAI } | null = null;

/** One shared client per API key, so requests reuse its connection setup. */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (cachedClient?.apiKey !== apiKey) {
    cachedClient = { apiKey, client: new GoogleGenAI({ apiKey }) };
  }
  return cachedClient.client;
}

/** Appends the untrusted-data rule to every system prompt so it can never be forgotten. */
export function buildSystemInstruction(custom?: string): string {
  return custom ? `${custom}\n\n${UNTRUSTED_DATA_RULE}` : UNTRUSTED_DATA_RULE;
}
