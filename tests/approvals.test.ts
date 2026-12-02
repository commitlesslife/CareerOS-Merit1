import { describe, expect, it } from "vitest";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { resolveApproval } from "@/lib/features/agent/approvals";
import type { Milestone, Opportunity, PendingApproval, StudentProfile } from "@/lib/types";

const done: Milestone = {
  id: "done-1",
  title: "Finished",
  dueDate: "2026-01-01",
  status: "done",
  skills: [],
};
const old: Milestone = { ...done, id: "old-1", title: "Old plan", status: "todo" };
const replacement: Milestone = { ...old, id: "new-1", title: "New plan", dueDate: "2026-02-01" };

const opportunity = (id: string): Opportunity => ({
  id,
  title: `Opp ${id}`,
  type: "hackathon",
  deadline: "2026-12-31",
  link: "https://example.com",
  matchScore: 70,
  matchReason: "fits",
  status: "suggested",
});

function approval(overrides: Partial<PendingApproval>): PendingApproval {
  return {
    id: "apr-1",
    agent: "Planner",
    title: "Do a thing",
    description: "",
    actionType: "other",
    createdAt: "2026-01-01T00:00:00Z",
    status: "pending",
    ...overrides,
  };
}

function profileWith(approvals: PendingApproval[]): StudentProfile {
  return {
    ...EMPTY_PROFILE,
    roadmap: { milestones: [done, old] },
    opportunities: [opportunity("o1"), opportunity("o2")],
    pendingApprovals: approvals,
  };
}

describe("resolveApproval", () => {
  it("returns null for an unknown approval id", () => {
    expect(resolveApproval(profileWith([approval({})]), "missing", "approved")).toBeNull();
  });

  it("returns null when the approval was already decided", () => {
    const profile = profileWith([approval({ status: "approved" })]);

    expect(resolveApproval(profile, "apr-1", "approved")).toBeNull();
  });

  it("changes only the status when rejected", () => {
    const profile = profileWith([
      approval({ actionType: "reroute_roadmap", payload: { milestones: [replacement] } }),
    ]);

    const changes = resolveApproval(profile, "apr-1", "rejected");

    expect(changes).toEqual({
      pendingApprovals: [expect.objectContaining({ status: "rejected" })],
    });
    expect(changes).not.toHaveProperty("roadmap");
  });

  it("applies an approved reroute, keeping done milestones", () => {
    const profile = profileWith([
      approval({ actionType: "reroute_roadmap", payload: { milestones: [replacement] } }),
    ]);

    const changes = resolveApproval(profile, "apr-1", "approved");

    expect(changes?.pendingApprovals[0].status).toBe("approved");
    expect(changes?.roadmap?.milestones.map((m) => m.id)).toEqual(["done-1", "new-1"]);
  });

  it("leaves the roadmap untouched when the reroute payload is malformed", () => {
    const profile = profileWith([
      approval({ actionType: "reroute_roadmap", payload: { milestones: "not-a-list" } }),
    ]);

    const changes = resolveApproval(profile, "apr-1", "approved");

    expect(changes?.pendingApprovals[0].status).toBe("approved");
    expect(changes).not.toHaveProperty("roadmap");
  });

  it("marks only the targeted opportunity as approved", () => {
    const profile = profileWith([
      approval({ actionType: "apply_opportunity", payload: { opportunityId: "o2" } }),
    ]);

    const changes = resolveApproval(profile, "apr-1", "approved");

    expect(changes?.opportunities?.map((o) => [o.id, o.status])).toEqual([
      ["o1", "suggested"],
      ["o2", "approved"],
    ]);
  });

  it("ignores a malformed opportunity payload but still records the decision", () => {
    const profile = profileWith([approval({ actionType: "apply_opportunity", payload: {} })]);

    const changes = resolveApproval(profile, "apr-1", "approved");

    expect(changes?.pendingApprovals[0].status).toBe("approved");
    expect(changes).not.toHaveProperty("opportunities");
  });

  it("only updates the status for actions with no side effect", () => {
    const profile = profileWith([approval({ actionType: "update_goal" })]);

    expect(resolveApproval(profile, "apr-1", "approved")).toEqual({
      pendingApprovals: [expect.objectContaining({ status: "approved" })],
    });
  });

  it("does not mutate the original profile", () => {
    const profile = profileWith([approval({})]);

    resolveApproval(profile, "apr-1", "approved");

    expect(profile.pendingApprovals[0].status).toBe("pending");
  });
});

describe("demo persona approvals", () => {
  it("approving Arjun's seeded reroute actually changes his roadmap", () => {
    const arjun = DEMO_PERSONAS.arjun;
    const seeded = arjun.pendingApprovals[0];
    const changes = resolveApproval(arjun, seeded.id, "approved");
    expect(changes?.roadmap?.milestones.length).toBeGreaterThan(0);
    expect(changes?.roadmap?.milestones.some((m) => m.status === "missed")).toBe(false);
  });
});
