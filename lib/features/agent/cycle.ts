import "server-only";
import { todayIso } from "@/lib/features/roadmap/milestones";
import type { PendingApproval } from "@/lib/types";
import type { AgentCycleRequest, AgentCycleResponse } from "./cycle-schemas";
import {
  ADVOCATE_EVENTS,
  checkRoadmap,
  logStep,
  planWeek,
  scoutCatalog,
  scoutLiveSafely,
  sendDigest,
} from "./cycle-steps";

/**
 * One autonomous weekly cycle across the agent team. Agents only PROPOSE
 * changes (approvals); the student stays in control of every decision.
 */
export async function runAgentCycle(req: AgentCycleRequest): Promise<AgentCycleResponse> {
  const { profile } = req;
  const today = todayIso();
  const [start, roadmapLog, scoutLog, liveLog, planLog, end] = Array.from({ length: 6 }, logStep);

  start.emit("Orchestrator", "Weekly cycle started", "Planner → Scout → Planner → Advocate.");
  const catalog = scoutCatalog(profile, today, scoutLog.emit);
  // The roadmap check, live search and weekly plan do not depend on each other, so their
  // model calls run together; each step keeps its own log so the feed still reads in order.
  const [reroute, live, weeklyPlan] = await Promise.all([
    checkRoadmap(profile, today, roadmapLog.emit),
    req.liveSearch ? scoutLiveSafely(profile, liveLog.emit) : { summary: "", leads: [] },
    planWeek(profile, catalog.opportunities, today),
  ]);
  planLog.emit(
    "Planner",
    "Weekly plan ready",
    `${weeklyPlan.focus} (${weeklyPlan.tasks.length} tasks)`
  );
  const newApprovals = [reroute, catalog.shortlist].filter((a): a is PendingApproval => a !== null);

  const telegram = await sendDigest(profile, {
    approvals: newApprovals,
    opportunities: catalog.opportunities,
    plan: weeklyPlan,
  });
  const advocate = ADVOCATE_EVENTS[telegram === "sent" ? "sent" : "pending"];
  end.emit("Advocate", advocate.action, advocate.detail);
  end.emit("Orchestrator", "Cycle complete", `${newApprovals.length} decision(s) waiting for you.`);

  return {
    ok: true,
    events: [start, roadmapLog, scoutLog, liveLog, planLog, end].flatMap((step) => step.events),
    weeklyPlan,
    newOpportunities: catalog.opportunities,
    newApprovals,
    liveLeads: live.leads,
    liveSummary: live.summary,
    telegram,
  };
}
