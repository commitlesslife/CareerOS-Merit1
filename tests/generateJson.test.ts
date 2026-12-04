import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const generateContent = vi.hoisted(() => vi.fn());
const usedKeys = vi.hoisted(() => [] as string[]);
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    constructor(private readonly opts: { apiKey: string }) {}
    models = {
      generateContent: (req: unknown) => {
        usedKeys.push(this.opts.apiKey);
        return generateContent(req);
      },
    };
  },
}));

import { AIUnavailableError } from "@/lib/ai-helpers";
import { generateJSON } from "@/lib/gemini";
import { getGeminiApiKeys, getGeminiClient } from "@/lib/gemini/client";

const Answer = z.object({ title: z.string() });

describe("generateJSON", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODELS", "model-a");
    generateContent.mockReset();
    usedKeys.length = 0;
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

  it("reads several comma-separated keys, ignoring blanks", () => {
    vi.stubEnv("GEMINI_API_KEY", " key-1 , key-2,, ");
    expect(getGeminiApiKeys()).toEqual(["key-1", "key-2"]);
  });

  it("spreads calls across keys in turn", async () => {
    vi.stubEnv("GEMINI_API_KEY", "key-1,key-2");
    generateContent.mockResolvedValue({ text: '{"title":"Plan"}' });
    await generateJSON("one", Answer);
    await generateJSON("two", Answer);
    expect(new Set(usedKeys)).toEqual(new Set(["key-1", "key-2"]));
  });

  it("retries a quota error on the next key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "key-1,key-2");
    generateContent
      .mockRejectedValueOnce(Object.assign(new Error("Resource exhausted"), { status: 429 }))
      .mockResolvedValueOnce({ text: '{"title":"Plan"}' });
    await expect(generateJSON("prompt", Answer)).resolves.toEqual({ title: "Plan" });
    expect(usedKeys).toHaveLength(2);
    expect(usedKeys[0]).not.toBe(usedKeys[1]);
  });
});
