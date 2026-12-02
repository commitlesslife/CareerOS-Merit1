import "server-only";
import {
  GoogleGenAI,
  ThinkingLevel,
  type Content,
  type FunctionDeclaration,
  type Part,
} from "@google/genai";
import { z, type ZodType } from "zod";
import {
  ModelHealth,
  runWithModelFallback,
  safeParseJson,
  UNTRUSTED_DATA_RULE,
} from "./ai-helpers";

const DEFAULT_MODEL_CHAIN =
  "gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash,gemini-3.8-flash";

/** Shared circuit breaker: overloaded models are skipped for 60s across requests. */
const modelHealth = new ModelHealth(60_000);
/** Search grounding has its own quota, so it gets a separate breaker. */
const groundedModelHealth = new ModelHealth(5 * 60_000);
const CALL_TIMEOUT_MS = 30_000;
/** Speech has its own models and quota, so it gets its own breaker. */
const speechModelHealth = new ModelHealth(60_000);
const DEFAULT_TTS_CHAIN =
  "gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts,gemini-3.1-flash-tts-preview";

/** Ordered text-to-speech model chain (env GEMINI_TTS_MODELS). */
export function getSpeechModelChain(): string[] {
  return (process.env.GEMINI_TTS_MODELS || DEFAULT_TTS_CHAIN)
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
}

export function getModelChain(): string[] {
  const rawList = (process.env.GEMINI_MODELS || DEFAULT_MODEL_CHAIN)
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  const override = process.env.GEMINI_MODEL?.trim();
  if (!override) return rawList.length > 0 ? rawList : [DEFAULT_MODEL_CHAIN.split(",")[0]];

  return [override, ...rawList.filter((m) => m !== override)];
}

export function getDefaultModel(): string {
  return getModelChain()[0];
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
}

function buildSystemInstruction(custom?: string): string {
  return custom ? `${custom}\n\n${UNTRUSTED_DATA_RULE}` : UNTRUSTED_DATA_RULE;
}

export interface GenerateOptions {
  systemInstruction?: string;
  useSearchGrounding?: boolean;
  model?: string;
}

export async function generateJSON<T>(
  prompt: string,
  zodSchema: ZodType<T>,
  opts: GenerateOptions = {}
): Promise<T> {
  const ai = getGeminiClient();
  const models = opts.model
    ? [opts.model, ...getModelChain().filter((m) => m !== opts.model)]
    : getModelChain();
  const jsonSchema = z.toJSONSchema(zodSchema) as Record<string, unknown>;
  const systemInstruction = buildSystemInstruction(opts.systemInstruction);

  const callModelOnce = async (model: string, attemptPrompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model,
      contents: attemptPrompt,
      config: {
        abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
        systemInstruction,
        responseMimeType: "application/json",
        responseJsonSchema: jsonSchema,
        ...(opts.useSearchGrounding ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });
    const raw = response.text;
    if (!raw) {
      throw new Error("Gemini returned empty text for JSON generation.");
    }
    return raw;
  };

  const rawText = await runWithModelFallback({
    health: modelHealth,
    models,
    call: (model) => callModelOnce(model, prompt),
  });

  try {
    return zodSchema.parse(safeParseJson(rawText));
  } catch (firstErr) {
    const reason = firstErr instanceof Error ? firstErr.message : String(firstErr);
    const retryPrompt = `${prompt}\n\nIMPORTANT: Your previous response failed JSON schema validation (${reason}). Return ONLY valid JSON strictly matching the required schema.`;
    const retryRaw = await runWithModelFallback({
      health: modelHealth,
      models,
      call: (model) => callModelOnce(model, retryPrompt),
    });
    return zodSchema.parse(safeParseJson(retryRaw));
  }
}

export async function generateText(prompt: string, opts: GenerateOptions = {}): Promise<string> {
  const ai = getGeminiClient();
  const models = opts.model
    ? [opts.model, ...getModelChain().filter((m) => m !== opts.model)]
    : getModelChain();
  const systemInstruction = buildSystemInstruction(opts.systemInstruction);

  return runWithModelFallback({
    health: modelHealth,
    models,
    call: async (model) => {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
          systemInstruction,
          ...(opts.useSearchGrounding ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });
      return response.text ?? "";
    },
  });
}

export interface GroundedSource {
  title: string;
  uri: string;
}

export interface GroundedResult {
  text: string;
  sources: GroundedSource[];
}

/**
 * Runs a Google Search–grounded generation. Sources come only from the
 * grounding metadata returned by the API, never from model-written text.
 */
export async function generateGrounded(
  prompt: string,
  opts: Omit<GenerateOptions, "useSearchGrounding"> = {}
): Promise<GroundedResult> {
  const ai = getGeminiClient();
  const systemInstruction = buildSystemInstruction(opts.systemInstruction);

  return runWithModelFallback({
    health: groundedModelHealth,
    models: getModelChain(),
    call: async (model) => {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seen = new Set<string>();
      const sources: GroundedSource[] = [];
      for (const chunk of chunks) {
        const uri = chunk.web?.uri;
        if (!uri || seen.has(uri)) continue;
        seen.add(uri);
        sources.push({ title: (chunk.web?.title ?? uri).slice(0, 200), uri });
      }
      return { text: response.text ?? "", sources };
    },
  });
}

export async function* streamText(
  prompt: string,
  opts: GenerateOptions = {}
): AsyncGenerator<string> {
  const ai = getGeminiClient();
  const model = opts.model || getDefaultModel();
  const stream = await ai.models.generateContentStream({
    model,
    contents: prompt,
    config: {
      abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      systemInstruction: buildSystemInstruction(opts.systemInstruction),
      ...(opts.useSearchGrounding ? { tools: [{ googleSearch: {} }] } : {}),
    },
  });

  for await (const chunk of stream) {
    if (chunk.text) {
      yield chunk.text;
    }
  }
}

export interface FunctionCallHandler {
  declaration: FunctionDeclaration;
  execute: (
    args: Record<string, unknown>
  ) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export interface FunctionCallingLoopOptions {
  prompt: string;
  systemInstruction?: string;
  tools: FunctionCallHandler[];
  maxSteps?: number;
  model?: string;
}

export async function runFunctionCallingLoop(
  opts: FunctionCallingLoopOptions
): Promise<{ text: string; stepsUsed: number }> {
  const ai = getGeminiClient();
  const models = opts.model
    ? [opts.model, ...getModelChain().filter((m) => m !== opts.model)]
    : getModelChain();
  const maxSteps = opts.maxSteps ?? 5;
  const systemInstruction = buildSystemInstruction(opts.systemInstruction);

  const toolMap = new Map<string, FunctionCallHandler>();
  const declarations: FunctionDeclaration[] = [];
  for (const t of opts.tools) {
    if (t.declaration.name) {
      toolMap.set(t.declaration.name, t);
      declarations.push(t.declaration);
    }
  }

  const contents: Content[] = [{ role: "user", parts: [{ text: opts.prompt }] }];
  let stepsUsed = 0;
  let finalText = "";

  for (let step = 0; step < maxSteps; step++) {
    stepsUsed = step + 1;
    const response = await runWithModelFallback({
      health: modelHealth,
      models,
      call: (model) =>
        ai.models.generateContent({
          model,
          contents,
          config: {
            abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
            systemInstruction,
            // Low thinking keeps multi-step tool loops responsive enough for live use.
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: declarations.length > 0 ? [{ functionDeclarations: declarations }] : undefined,
          },
        }),
    });

    const candidateContent = response.candidates?.[0]?.content;
    if (candidateContent) {
      contents.push(candidateContent);
    }

    const calls = response.functionCalls;
    if (!calls || calls.length === 0) {
      finalText = response.text ?? "";
      break;
    }

    const responseParts: Part[] = [];
    for (const call of calls) {
      const name = call.name ?? "";
      const handler = toolMap.get(name);
      let resultObj: Record<string, unknown>;

      if (!handler) {
        resultObj = { error: `Unknown tool: ${name}` };
      } else {
        try {
          const args = (call.args ?? {}) as Record<string, unknown>;
          resultObj = await handler.execute(args);
        } catch (err) {
          resultObj = { error: err instanceof Error ? err.message : String(err) };
        }
      }

      responseParts.push({
        functionResponse: {
          name,
          response: resultObj,
        },
      });
    }

    contents.push({ role: "user", parts: responseParts });
  }

  return { text: finalText, stepsUsed };
}

export interface GeneratedSpeech {
  audio: Uint8Array;
  mimeType: string;
}

/**
 * Generates natural speech with a Gemini TTS model. Used when the browser has
 * no voice for the language (common for Telugu and Hindi on desktop).
 */
export async function generateSpeech(text: string, languageCode: string): Promise<GeneratedSpeech> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set in environment variables.");

  // Direct REST call: the SDK's speechConfig mapping is rejected by the TTS models.
  return runWithModelFallback({
    health: speechModelHealth,
    models: getSpeechModelChain(),
    call: async (model) => {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
          body: JSON.stringify({
            // Only the words to speak go in the content — any instruction here gets read aloud.
            // The language travels in speechConfig.languageCode instead.
            contents: [{ parts: [{ text }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                languageCode,
                voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
              },
            },
          }),
        }
      );
      if (!res.ok) {
        // Shape matches what classifyAIError inspects (status + message).
        throw Object.assign(new Error(`TTS request failed with status ${res.status}`), {
          status: res.status,
        });
      }
      const json = (await res.json()) as {
        candidates?: {
          content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] };
        }[];
      };
      const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
      if (!inline?.data) throw new Error("TTS model returned no audio");
      return {
        audio: Uint8Array.from(Buffer.from(inline.data, "base64")),
        mimeType: inline.mimeType ?? "audio/wav",
      };
    },
  });
}
