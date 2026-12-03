import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Content, FunctionCall } from "@google/genai";

const { generateContent, sent } = vi.hoisted(() => ({
  generateContent: vi.fn(),
  /** A copy of the conversation on each request; the loop keeps growing one array. */
  sent: [] as unknown[],
}));
vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = {
      generateContent: (req: { contents: unknown }) => {
        sent.push(structuredClone(req.contents));
        return generateContent(req);
      },
    };
  },
}));

import { runFunctionCallingLoop, type FunctionCallHandler } from "@/lib/gemini";

/** A model turn that answers in text. */
const textTurn = (text: string) => ({
  text,
  functionCalls: undefined,
  candidates: [{ content: { role: "model", parts: [{ text }] } }],
});

/** A model turn that asks for tool calls. */
const callTurn = (...calls: FunctionCall[]) => ({
  text: undefined,
  functionCalls: calls,
  candidates: [{ content: { role: "model", parts: calls.map((c) => ({ functionCall: c })) } }],
});

function tool(name: string, execute: FunctionCallHandler["execute"]): FunctionCallHandler {
  return { declaration: { name, description: name }, execute };
}

/** What the loop sent the model on its nth request. */
const contentsOf = (call: number) => sent[call] as Content[];

describe("runFunctionCallingLoop", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODELS", "model-a");
    generateContent.mockReset();
    sent.length = 0;
  });

  it("returns the text of a turn that calls no tools", async () => {
    generateContent.mockResolvedValueOnce(textTurn("Focus on DSA."));
    const out = await runFunctionCallingLoop({ prompt: "What next?", tools: [] });
    expect(out).toEqual({ text: "Focus on DSA.", stepsUsed: 1 });
    expect(contentsOf(0)).toEqual([{ role: "user", parts: [{ text: "What next?" }] }]);
  });

  it("runs requested tools and feeds their results back before the final answer", async () => {
    const lookup = vi.fn(async (args: Record<string, unknown>) => ({ found: args.query }));
    generateContent
      .mockResolvedValueOnce(callTurn({ name: "search", args: { query: "SIH" } }))
      .mockResolvedValueOnce(textTurn("SIH fits you."));

    const out = await runFunctionCallingLoop({
      prompt: "Which hackathon?",
      tools: [tool("search", lookup)],
    });

    expect(lookup).toHaveBeenCalledWith({ query: "SIH" });
    expect(out).toEqual({ text: "SIH fits you.", stepsUsed: 2 });
    const second = contentsOf(1);
    expect(second.at(-1)).toEqual({
      role: "user",
      parts: [{ functionResponse: { name: "search", response: { found: "SIH" } } }],
    });
  });

  it("answers unknown and failing tools with an error the model can recover from", async () => {
    generateContent
      .mockResolvedValueOnce(callTurn({ name: "missing", args: {} }, { name: "broken", args: {} }))
      .mockResolvedValueOnce(textTurn("Sorry, I could not do that."));
    const broken = tool("broken", () => {
      throw new Error("database down");
    });

    await runFunctionCallingLoop({ prompt: "Do it", tools: [broken] });

    expect(contentsOf(1).at(-1)?.parts).toEqual([
      { functionResponse: { name: "missing", response: { error: "Unknown tool: missing" } } },
      { functionResponse: { name: "broken", response: { error: "database down" } } },
    ]);
  });

  it("does not offer tools that have no name", async () => {
    generateContent.mockResolvedValueOnce(textTurn("ok"));
    const unnamed: FunctionCallHandler = { declaration: {}, execute: () => ({}) };

    await runFunctionCallingLoop({ prompt: "hi", tools: [unnamed, tool("named", () => ({}))] });

    const config = generateContent.mock.calls[0]?.[0].config;
    expect(config.tools).toEqual([
      { functionDeclarations: [{ name: "named", description: "named" }] },
    ]);
  });

  it("stops after maxSteps and reports that it ran out", async () => {
    generateContent.mockResolvedValue(callTurn({ name: "loop", args: {} }));
    const out = await runFunctionCallingLoop({
      prompt: "Keep going",
      tools: [tool("loop", () => ({ again: true }))],
      maxSteps: 3,
    });
    expect(out).toEqual({ text: "", stepsUsed: 3 });
    expect(generateContent).toHaveBeenCalledTimes(3);
  });
});
