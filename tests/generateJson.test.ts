import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

import { AIUnavailableError } from "@/lib/ai-helpers";
import { generateJSON } from "@/lib/gemini";
import { getGeminiClient } from "@/lib/gemini/client";

const Answer = z.object({ title: z.string() });

describe("generateJSON", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODELS", "model-a");
    generateContent.mockReset();
  });

  it("returns the validated answer", async () => {
    generateContent.mockResolvedValueOnce({ text: '{"title":"Plan"}' });
    await expect(generateJSON("prompt", Answer)).resolves.toEqual({ title: "Plan" });
  });

  it("repairs one wrong-shaped answer, telling the model what failed", async () => {
    generateContent
      .mockResolvedValueOnce({ text: '{"name":"oops"}' })
      .mockResolvedValueOnce({ text: '{"title":"Fixed"}' });
    await expect(generateJSON("prompt", Answer)).resolves.toEqual({ title: "Fixed" });
    expect(generateContent.mock.calls[1]?.[0].contents).toMatch(/failed JSON schema validation/);
  });

  it("reports the AI as unavailable when the repair is wrong too", async () => {
    generateContent.mockResolvedValue({ text: "not json" });
    await expect(generateJSON("prompt", Answer)).rejects.toBeInstanceOf(AIUnavailableError);
  });

  it("reuses one client for the same key", () => {
    expect(getGeminiClient()).toBe(getGeminiClient());
  });
});
