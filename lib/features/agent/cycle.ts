import "server-only";
import { asData } from "@/lib/ai-helpers";
import { formatProfileBrief, toProfileBrief } from "@/lib/features/profile-brief";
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

const PLANNER_WEEKLY_SYSTEM = `You are "Planner" inside CareerOS, an AI career GPS for Indian students. Write this week's action plan: 3–5 concrete tasks (each doable in 30–120 minutes) that move the student toward their chosen path, using their roadmap and the opportunities Scout found. Tasks start with a verb. Never invent URLs.`;

const SCOUT_LIVE_SYSTEM = `You are "Scout" inside CareerOS. Search for currently open or upcoming opportunities in India (next ~60 days) that fit the student. Reply in at most 5 short bullet lines: name — who it's for — why it fits. Do not write URLs; sources are attached automatically.`;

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
  const upcoming = profile.roadmap.milestones
    .filter((m) => m.status !== "done")
    .slice(0, 4)
    .map((m) => `- [${m.status}] due ${m.dueDate}: ${m.title}`)
    .join("\n");
  const opps = opportunities
    .map((o) => `- ${o.title} (${o.type}, deadline ${o.deadline})`)
    .join("\n");
  const draft = await generateJSON(
    `${formatProfileBrief(toProfileBrief(profile))}
${asData("chosen_path", profile.chosenPath || "still exploring")}
${asData("roadmap", upcoming || "no roadmap yet")}
${asData("opportunities", opps || "none this week")}
Today is ${today}. Write this week's focus (one line) and 3–5 tasks.`,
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
  const stage = toProfileBrief(profile).educationLevel;
  const interests = [...profile.interests, ...profile.skills.map((s) => s.name)]
    .slice(0, 8)
    .join(", ");
  const result = await generateGrounded(
    `Find hackathons, internships, scholarships or competitions in India open to a ${stage} student interested in: ${interests || "general"}. Chosen path: ${profile.chosenPath || "exploring"}.`,
    { systemInstruction: SCOUT_LIVE_SYSTEM }
  );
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
  const events: AgentEvent[] = [];
  const emit = makeEventFactory(events);

  emit("Orchestrator", "Weekly cycle started", "Planner → Scout → Planner → Advocate.");

  const reroute = await checkRoadmap(profile, today, emit);
  const catalog = scoutCatalog(profile, today, emit);
  const live = req.liveSearch ? await scoutLiveSafely(profile, emit) : { summary: "", leads: [] };
  const newApprovals = [reroute, catalog.shortlist].filter((a): a is PendingApproval => a !== null);

  const weeklyPlan = await planWeek(profile, catalog.opportunities, today);
  emit("Planner", "Weekly plan ready", `${weeklyPlan.focus} (${weeklyPlan.tasks.length} tasks)`);

  const telegram = await sendDigest(profile, {
    approvals: newApprovals,
    opportunities: catalog.opportunities,
    plan: weeklyPlan,
  });
  const advocate = ADVOCATE_EVENTS[telegram === "sent" ? "sent" : "pending"];
  emit("Advocate", advocate.action, advocate.detail);

  emit("Orchestrator", "Cycle complete", `${newApprovals.length} decision(s) waiting for you.`);
  return {
    ok: true,
    events,
    weeklyPlan,
    newOpportunities: catalog.opportunities,
    newApprovals,
    liveLeads: live.leads,
    liveSummary: live.summary,
    telegram,
  };
}
