import { describe, expect, it } from "vitest";
import { buildDigest } from "@/lib/features/agent/digest";
import type { Opportunity, PendingApproval, WeeklyPlan } from "@/lib/types";

const plan: WeeklyPlan = {
  id: "w1",
  weekOf: "2026-06-01",
  focus: "Ship the portfolio",
  tasks: [
    { id: "t1", title: "Write README", done: false },
    { id: "t2", title: "Deploy site", done: false },
  ],
};

const opportunity = (title: string, deadline: string): Opportunity => ({
  id: title,
  title,
  type: "hackathon",
  deadline,
  link: "https://example.com",
  matchScore: 80,
  matchReason: "fits",
  status: "suggested",
});

const approval: PendingApproval = {
  id: "a1",
  agent: "Planner",
  title: "Approve recalculated roadmap",
  description: "",
  actionType: "reroute_roadmap",
  createdAt: "2026-06-01T00:00:00Z",
  status: "pending",
};

describe("buildDigest", () => {
  it("includes the approvals section only when approvals exist", () => {
    const base = { name: "Asha", opportunities: [], plan };

    const without = buildDigest({ ...base, approvals: [] });
    const withApprovals = buildDigest({ ...base, approvals: [approval] });

    expect(without).not.toContain("Waiting for your approval");
    expect(withApprovals).toContain(
      "Waiting for your approval:\n• Planner: Approve recalculated roadmap"
    );
  });

  it("numbers the weekly tasks under the focus line", () => {
    const text = buildDigest({ name: "Asha", approvals: [], opportunities: [], plan });

    expect(text).toContain("This week: Ship the portfolio\n1. Write README\n2. Deploy site");
  });

  it("shows 'rolling deadline' for Rolling and the date otherwise", () => {
    const text = buildDigest({
      name: "",
      approvals: [],
      opportunities: [opportunity("Open Call", "Rolling"), opportunity("Hack", "2026-07-01")],
      plan,
    });

    expect(text).toContain("• Open Call (80% match, rolling deadline)");
    expect(text).toContain("• Hack (80% match, deadline 2026-07-01)");
  });

  it("lists at most three opportunities", () => {
    const opportunities = ["A", "B", "C", "D"].map((t) => opportunity(t, "Rolling"));

    const text = buildDigest({ name: "", approvals: [], opportunities, plan });

    expect(text).toContain("• C (");
    expect(text).not.toContain("• D (");
  });

  it("greets the student by name only when one is known", () => {
    const input = { approvals: [], opportunities: [], plan };

    expect(buildDigest({ ...input, name: "Asha" })).toContain("weekly check-in for Asha");
    expect(buildDigest({ ...input, name: "" })).toContain("weekly check-in\n");
  });
});
