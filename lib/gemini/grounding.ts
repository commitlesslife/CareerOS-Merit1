import "server-only";
import type { GroundingChunk } from "@google/genai";
import { runWithModelFallback } from "@/lib/ai-helpers";
import {
  buildSystemInstruction,
  CALL_TIMEOUT_MS,
  getGeminiClient,
  getModelChain,
  groundedModelHealth,
  type GenerateOptions,
} from "./client";

export interface GroundedSource {
  title: string;
  uri: string;
}

export interface GroundedResult {
  text: string;
  sources: GroundedSource[];
}

/** Turns grounding metadata into unique web sources, titles capped so the UI stays tidy. */
export function collectGroundedSources(chunks: GroundingChunk[]): GroundedSource[] {
  const seen = new Set<string>();
  const sources: GroundedSource[] = [];
  for (const chunk of chunks) {
    const uri = chunk.web?.uri;
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({ title: (chunk.web?.title ?? uri).slice(0, 200), uri });
  }
  return sources;
}

/**
 * Runs a Google Search–grounded generation. Sources come only from the
 * grounding metadata returned by the API, never from model-written text.
 * Uses the configured model chain as-is; `opts.model` is not applied here.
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
      return { text: response.text ?? "", sources: collectGroundedSources(chunks) };
    },
  });
}
