import "server-only";
import { z, type ZodType } from "zod";
import { runWithModelFallback, safeParseJson } from "./ai-helpers";
import {
  buildSystemInstruction,
  CALL_TIMEOUT_MS,
  getGeminiClient,
  getModelChain,
  modelHealth,
  preferModel,
  type GeminiAttachment,
  type GenerateOptions,
} from "./gemini/client";

export type { GeminiAttachment, GenerateOptions } from "./gemini/client";
export {
  runFunctionCallingLoop,
  type FunctionCallHandler,
  type FunctionCallingLoopOptions,
} from "./gemini/function-calling";
export { generateGrounded, type GroundedResult, type GroundedSource } from "./gemini/grounding";
export { generateSpeech, type GeneratedSpeech } from "./gemini/speech";

/** Adds Google Search grounding to a request only when the caller asked for it. */
function searchTools(useSearchGrounding?: boolean) {
  return useSearchGrounding ? { tools: [{ googleSearch: {} }] } : {};
}

/** Plain prompt, or one user turn with the prompt followed by any attached files. */
function promptContents(prompt: string, attachments: readonly GeminiAttachment[] = []) {
  if (attachments.length === 0) return prompt;
  const files = attachments.map((a) => ({ inlineData: { mimeType: a.mimeType, data: a.data } }));
  return [{ role: "user", parts: [{ text: prompt }, ...files] }];
}

/** Tells the model why its last answer was rejected so the single repair attempt can fix it. */
function repairPrompt(prompt: string, failure: unknown): string {
  const reason = failure instanceof Error ? failure.message : String(failure);
  return `${prompt}\n\nIMPORTANT: Your previous response failed JSON schema validation (${reason}). Return ONLY valid JSON strictly matching the required schema.`;
}

export async function generateJSON<T>(
  prompt: string,
  zodSchema: ZodType<T>,
  opts: GenerateOptions = {}
): Promise<T> {
  const ai = getGeminiClient();
  const models = preferModel(getModelChain(), opts.model);
  const jsonSchema = z.toJSONSchema(zodSchema) as Record<string, unknown>;
  const systemInstruction = buildSystemInstruction(opts.systemInstruction);

  const callModelOnce = async (model: string, attemptPrompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model,
      contents: promptContents(attemptPrompt, opts.attachments),
      config: {
        abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
        systemInstruction,
        responseMimeType: "application/json",
        responseJsonSchema: jsonSchema,
        ...searchTools(opts.useSearchGrounding),
      },
    });
    const raw = response.text;
    if (!raw) {
      throw new Error("Gemini returned empty text for JSON generation.");
    }
    return raw;
  };

  const generate = (attemptPrompt: string) =>
    runWithModelFallback({
      health: modelHealth,
      models,
      call: (model) => callModelOnce(model, attemptPrompt),
    });

  const rawText = await generate(prompt);
  try {
    return zodSchema.parse(safeParseJson(rawText));
  } catch (firstErr) {
    const retryRaw = await generate(repairPrompt(prompt, firstErr));
    return zodSchema.parse(safeParseJson(retryRaw));
  }
}

export async function generateText(prompt: string, opts: GenerateOptions = {}): Promise<string> {
  const ai = getGeminiClient();
  const models = preferModel(getModelChain(), opts.model);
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
          ...searchTools(opts.useSearchGrounding),
        },
      });
      return response.text ?? "";
    },
  });
}
