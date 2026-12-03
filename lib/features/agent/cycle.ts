import "server-only";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { findSlippedMilestones, todayIso } from "@/lib/features/roadmap/milestones";
import { proposeReroute } from "@/lib/features/roadmap/service";
import { generateGrounded, generateJSON } from "@/lib/gemini";
import { getAllKnowledge } from "@/lib/knowledge";
import { logError } from "@/lib/log";
import { sendTelegramMessage } from "@/lib/telegram";
import type {
  AgentEvent,
  AgentName,
  Opportunity,
  PendingApproval,
  StudentProfile,
  WeeklyPlan,
} from "@/lib/types";
import { isSafeHttpsUrl } from "@/lib/url";
import {
  WeeklyPlanDraftSchema,
  type AgentCycleRequest,
  type AgentCycleResponse,
  type LiveLead,
  type TelegramStatus,
} from "./cycle-schemas";
import { buildDigest } from "./digest";
import { matchOpportunities, toOpportunity } from "./matching";
import {
  buildScoutLivePrompt,
  buildWeeklyPlanPrompt,
  PLANNER_WEEKLY_SYSTEM,
  SCOUT_LIVE_SYSTEM,
} from "./prompts";

/** Records one step in the cycle's visible activity log. */
type Emit = (agent: AgentName, action: string, detail: string) => void;

/** The agent-authored fields of an approval; id, timestamp and status are filled in. */
type ApprovalDraft = Pick<PendingApproval, "agent" | "title" | "description" | "actionType"> & {
  payload: Record<string, unknown>;
};

/** Advocate log lines, keyed by whether the Telegram digest actually went out. */
const ADVOCATE_EVENTS = {
  sent: {
    action: "Telegram digest sent",
    detail: "Sent your weekly summary to Telegram. Approvals wait for you in the app.",
  },
  pending: {
    action: "Digest ready",
    detail: "Link Telegram to get this summary on your phone.",
  },
};

/** One step's own event list, so steps can run together and still log in order. */
function logStep(): { events: AgentEvent[]; emit: Emit } {
  const events: AgentEvent[] = [];
  return { events, emit: makeEventFactory(events) };
}

function makeEventFactory(events: AgentEvent[]): Emit {
  return (agent, action, detail) => {
    events.push({
      id: `evt-${crypto.randomUUID()}`,
      timestamp: new Date().toISOString(),
      agent,
      action,
      detail: detail.slice(0, 4000),
    });
  };
}

/** Wraps an agent proposal as a pending approval, trimmed to the schema's length limits. */
function approval(draft: ApprovalDraft): PendingApproval {
  return {
    id: `apr-${crypto.randomUUID()}`,
    agent: draft.agent,
    title: draft.title.slice(0, 500),
    description: draft.description.slice(0, 4000),
    actionType: draft.actionType,
    payload: draft.payload,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
}

async function planWeek(
  profile: StudentProfile,
  opportunities: Opportunity[],
  today: string
): Promise<WeeklyPlan> {
  const draft = await generateJSON(
    buildWeeklyPlanPrompt(profile, opportunities, today),
    WeeklyPlanDraftSchema,
    { systemInstruction: PLANNER_WEEKLY_SYSTEM }
  );
  return {
    id: `week-${crypto.randomUUID()}`,
    weekOf: today,
    focus: draft.focus,
    tasks: draft.tasks.map((title) => ({ id: `task-${crypto.randomUUID()}`, title, done: false })),
  };
}

async function scoutLive(profile: StudentProfile): Promise<{ summary: string; leads: LiveLead[] }> {
  const result = await generateGrounded(buildScoutLivePrompt(profile), {
    systemInstruction: SCOUT_LIVE_SYSTEM,
  });
  return {
    summary: result.text.slice(0, 1500),
    leads: result.sources.filter((s) => isSafeHttpsUrl(s.uri)).slice(0, 5),
  };
}

/** Planner step: proposes a reroute when milestones slipped, unless one is already waiting. */
async function checkRoadmap(
  profile: StudentProfile,
  today: string,
  emit: Emit
): Promise<PendingApproval | null> {
  const slipped = findSlippedMilestones(profile.roadmap.milestones, today);
  const hasPendingReroute = profile.pendingApprovals.some(
    (a) => a.status === "pending" && a.actionType === "reroute_roadmap"
  );
  if (slipped.length === 0 || !profile.chosenPath || hasPendingReroute) {
    const detail =
      slipped.length > 0
        ? "Reroute already awaiting your approval."
        : "On track — no slipped milestones.";
    emit("Planner", "Roadmap check", detail);
    return null;
  }

  emit("Planner", "Detected slipped milestones", slipped.map((m) => m.title).join(" · "));
  const proposal = await proposeReroute({
    student: toProfileBrief(profile),
    chosenPath: profile.chosenPath,
    skills: profile.skills.map(({ name, level, verified }) => ({ name, level, verified })),
    milestones: profile.roadmap.milestones,
  });
  const pending = approval({
    agent: "Planner",
    title: "Approve recalculated roadmap",
    description: `${proposal.summary} ${proposal.changes.join(" · ")}`,
    actionType: "reroute_roadmap",
    payload: { milestones: proposal.milestones },
  });
  emit("Planner", "Proposed a new route", proposal.summary);
  return pending;
}

/** Scout step: the top catalog matches the student has not seen yet, plus a shortlist proposal for the best one. */
function scoutCatalog(
  profile: StudentProfile,
  today: string,
  emit: Emit
): { opportunities: Opportunity[]; shortlist: PendingApproval | null } {
  const known = new Set(profile.opportunities.map((o) => o.id));
  const matches = matchOpportunities(profile, getAllKnowledge(), today, 6).filter(
    (m) => !known.has(m.item.id)
  );
  const opportunities = matches.slice(0, 3).map(toOpportunity);
  if (opportunities.length === 0) {
    emit("Scout", "Catalog scan", "No new matches in the curated catalog this week.");
    return { opportunities, shortlist: null };
  }

  emit(
    "Scout",
    `Matched ${opportunities.length} opportunities`,
    opportunities.map((o) => `${o.title} (${o.matchScore}%)`).join(" · ")
  );
  const top = opportunities[0];
  const shortlist = approval({
    agent: "Scout",
    title: `Shortlist ${top.title}`,
    description: top.matchReason,
    actionType: "apply_opportunity",
    payload: { opportunityId: top.id },
  });
  return { opportunities, shortlist };
}

/** Optional live Google Search scan; a failure is logged and never fails the cycle. */
async function scoutLiveSafely(
  profile: StudentProfile,
  emit: Emit
): Promise<{ summary: string; leads: LiveLead[] }> {
  try {
    const live = await scoutLive(profile);
    emit(
      "Scout",
      "Live Google Search scan",
      `${live.leads.length} live sources found via Search grounding.`
    );
    return live;
  } catch (err) {
    logError("agent:scoutLive", err);
    emit(
      "Scout",
      "Live scan skipped",
      "Live search was unavailable; catalog matches are still valid."
    );
    return { summary: "", leads: [] };
  }
}

/** Advocate step: sends the weekly digest to Telegram when the student linked a chat. */
async function sendDigest(
  profile: StudentProfile,
  digest: Omit<Parameters<typeof buildDigest>[0], "name">
): Promise<TelegramStatus> {
  if (!profile.telegramChatId) return "not-linked";
  try {
    const sent = await sendTelegramMessage(
      profile.telegramChatId,
      buildDigest({ name: profile.name, ...digest })
    );
    return sent ? "sent" : "not-configured";
  } catch (err) {
    logError("agent:telegram", err);
    return "failed";
  }
}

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
