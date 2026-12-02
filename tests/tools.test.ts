import { describe, expect, it } from "vitest";
import { z } from "zod";
import { TOOL_REGISTRY } from "@/lib/agents/tools";
import { parseToolArgs } from "@/lib/agents/tools/args";
import type { AgentToolContext } from "@/lib/agents/types";
import { DEMO_PERSONAS } from "@/lib/demo";
import type { AgentEvent, StudentProfile } from "@/lib/types";

function makeCtx(initial: StudentProfile) {
  let profile: StudentProfile = JSON.parse(JSON.stringify(initial)) as StudentProfile;
  const events: AgentEvent[] = [];
  const ctx: AgentToolContext = {
    getProfile: () => profile,
    setProfile: (next) => {
      profile = next;
    },
    pushEvent: (evt) => {
      const full: AgentEvent = {
        id: evt.id ?? `evt-${events.length + 1}`,
        timestamp: evt.timestamp ?? new Date().toISOString(),
        agent: evt.agent,
        action: evt.action,
        detail: evt.detail,
      };
      events.push(full);
      profile = { ...profile, activityLog: [full, ...profile.activityLog] };
      return full;
    },
    defaultAgent: "Planner",
  };
  return { ctx, getProfile: () => profile, events };
}

describe("agent tools", () => {
  it("updateMilestone updates existing milestone and rejects unknown id or invalid status", async () => {
    const { ctx, getProfile } = makeCtx(DEMO_PERSONAS.arjun);

    const okRes = await TOOL_REGISTRY.updateMilestone.execute(
      { id: "m-arjun-1", status: "done" },
      ctx
    );
    expect(okRes.ok).toBe(true);
    expect(getProfile().roadmap.milestones.find((m) => m.id === "m-arjun-1")?.status).toBe("done");

    const missingRes = await TOOL_REGISTRY.updateMilestone.execute(
      { id: "non-existent", status: "done" },
      ctx
    );
    expect(missingRes.ok).toBe(false);

    const badStatusRes = await TOOL_REGISTRY.updateMilestone.execute(
      { id: "m-arjun-1", status: "invalid-status" },
      ctx
    );
    expect(badStatusRes.ok).toBe(false);
  });

  it("addActivity rejects invalid agent names", async () => {
    const { ctx } = makeCtx(DEMO_PERSONAS.priya);
    const badRes = await TOOL_REGISTRY.addActivity.execute(
      { agent: "HackerAgent", action: "test", detail: "test" },
      ctx
    );
    expect(badRes.ok).toBe(false);

    const goodRes = await TOOL_REGISTRY.addActivity.execute(
      { agent: "Explorer", action: "hello", detail: "world" },
      ctx
    );
    expect(goodRes.ok).toBe(true);
  });

  it("proposeApproval creates a pending approval with UUID", async () => {
    const { ctx, getProfile } = makeCtx(DEMO_PERSONAS.priya);
    const res = await TOOL_REGISTRY.proposeApproval.execute(
      {
        title: "Reroute roadmap",
        description: "Shift missed milestone to next week",
        actionType: "reroute_roadmap",
      },
      ctx
    );
    expect(res.ok).toBe(true);
    expect(getProfile().pendingApprovals.length).toBe(1);
    expect(getProfile().pendingApprovals[0].status).toBe("pending");
    expect(getProfile().pendingApprovals[0].id).toMatch(/^app-/);
  });
});

describe("parseToolArgs", () => {
  const Schema = z.object({ query: z.string().max(3).default("") });

  it("returns parsed data with defaults applied", () => {
    expect(parseToolArgs(Schema, {}, "demo")).toEqual({ ok: true, data: { query: "" } });
  });

  it("turns a validation failure into the error payload the model sees", () => {
    const parsed = parseToolArgs(Schema, { query: "too long" }, "demo");
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.failure.ok).toBe(false);
      expect(parsed.failure.error).toEqual(expect.any(String));
    }
  });
});
