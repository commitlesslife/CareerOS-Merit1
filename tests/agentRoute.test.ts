import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/agent/route";
import { CAREER_AGENT_SYSTEM, runOrchestrator } from "@/lib/agents/orchestrator";
import { TOOL_REGISTRY } from "@/lib/agents/tools";
import { DEMO_PERSONAS } from "@/lib/demo";
import { runFunctionCallingLoop, type FunctionCallingLoopOptions } from "@/lib/gemini";

vi.mock("@/lib/gemini", () => ({ runFunctionCallingLoop: vi.fn() }));
const loop = vi.mocked(runFunctionCallingLoop);

/** Plays the model: calls the named tools in order, then answers with `reply`. */
function modelThatCalls(calls: [string, Record<string, unknown>][], reply: string) {
  loop.mockImplementation(async (opts: FunctionCallingLoopOptions) => {
    for (const [name, args] of calls) {
      const tool = opts.tools.find((t) => t.declaration.name === name);
      await tool?.execute(args);
    }
    return { text: reply, stepsUsed: calls.length + 1 };
  });
}

let requestCounter = 0;
function post(body: unknown): Request {
  requestCounter += 1;
  return new Request("http://localhost/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.8.0.${requestCounter}` },
    body: JSON.stringify(body),
  });
}

describe("runOrchestrator", () => {
  beforeEach(() => {
    loop.mockReset();
  });

  it("runs as the Career Agent with every registered tool", async () => {
    modelThatCalls([], "Focus on DSA this week.");
    const out = await runOrchestrator({ prompt: "What next?", profile: DEMO_PERSONAS.arjun });

    const opts = loop.mock.calls[0]?.[0];
    expect(opts?.systemInstruction).toBe(CAREER_AGENT_SYSTEM);
    expect(opts?.systemInstruction).toMatch(/^You are the CareerOS Career Agent/);
    expect(opts?.tools.map((t) => t.declaration.name).sort()).toEqual(
      Object.keys(TOOL_REGISTRY).sort()
    );
    expect(out.result).toBe("Focus on DSA this week.");
    expect(out.events).toEqual([]);
  });

  it("returns tool changes and their events without touching the input profile", async () => {
    modelThatCalls([["addActivity", { agent: "Scout", action: "Shortlisted SIH" }]], "Done.");
    const profile = DEMO_PERSONAS.arjun;
    const before = profile.activityLog.length;

    const out = await runOrchestrator({ prompt: "Shortlist SIH", profile });

    expect(out.events.map((e) => e.action)).toEqual(["Shortlisted SIH"]);
    expect(out.profile.activityLog[0]?.action).toBe("Shortlisted SIH");
    expect(profile.activityLog).toHaveLength(before);
  });

  it("never returns an empty reply", async () => {
    modelThatCalls([["addActivity", { action: "Logged" }]], "");
    const acted = await runOrchestrator({ prompt: "x", profile: DEMO_PERSONAS.arjun });
    expect(acted.result).toMatch(/activity feed/);

    modelThatCalls([], "");
    const idle = await runOrchestrator({ prompt: "x", profile: DEMO_PERSONAS.arjun });
    expect(idle.result).toMatch(/ask again/);
  });
});

describe("POST /api/agent", () => {
  beforeEach(() => {
    loop.mockReset();
  });

  it("answers with the student's own profile and the recent conversation", async () => {
    modelThatCalls([], "Yes, apply this week.");
    const res = await POST(
      post({
        prompt: "Should I apply?",
        profile: DEMO_PERSONAS.arjun,
        history: [{ role: "agent", text: "Smart India Hackathon fits you." }],
      })
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, result: "Yes, apply this week." });
    const prompt = loop.mock.calls[0]?.[0].prompt ?? "";
    expect(prompt).toContain("Arjun");
    expect(prompt).toContain("Agent: Smart India Hackathon fits you.");
  });

  it("rejects a request without a profile instead of answering as someone else", async () => {
    const res = await POST(post({ prompt: "What next?" }));
    expect(res.status).toBe(400);
    expect(loop).not.toHaveBeenCalled();
  });
});
