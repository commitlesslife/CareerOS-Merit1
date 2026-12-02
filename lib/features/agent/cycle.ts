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

function makeEventFactory(events: AgentEvent[]) {
  return (agent: AgentName, action: string, detail: string) => {
    events.push({
      id: `evt-${crypto.randomUUID()}`,
      timestamp: new Date().toISOString(),
      agent,
      action,
      detail: detail.slice(0, 4000),
    });
  };
}

function approval(
  agent: AgentName,
  title: string,
  description: string,
  actionType: PendingApproval["actionType"],
  payload: Record<string, unknown>
): PendingApproval {
  return {
    id: `apr-${crypto.randomUUID()}`,
    agent,
    title: title.slice(0, 500),
    description: description.slice(0, 4000),
    actionType,
    payload,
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

/**
 * One autonomous weekly cycle across the agent team. Agents only PROPOSE
 * changes (approvals); the student stays in control of every decision.
 */
export async function runAgentCycle(req: AgentCycleRequest): Promise<AgentCycleResponse> {
  const { profile } = req;
  const today = todayIso();
  const events: AgentEvent[] = [];
  const emit = makeEventFactory(events);
  const newApprovals: PendingApproval[] = [];

  emit("Orchestrator", "Weekly cycle started", "Planner → Scout → Planner → Advocate.");

  // 1. Planner: detect slipped milestones and propose a reroute.
  const slipped = findSlippedMilestones(profile.roadmap.milestones, today);
  const hasPendingReroute = profile.pendingApprovals.some(
    (a) => a.status === "pending" && a.actionType === "reroute_roadmap"
  );
  if (slipped.length > 0 && profile.chosenPath && !hasPendingReroute) {
    emit("Planner", "Detected slipped milestones", slipped.map((m) => m.title).join(" · "));
    const proposal = await proposeReroute({
      student: toProfileBrief(profile),
      chosenPath: profile.chosenPath,
      skills: profile.skills.map(({ name, level, verified }) => ({ name, level, verified })),
      milestones: profile.roadmap.milestones,
    });
    newApprovals.push(
      approval(
        "Planner",
        "Approve recalculated roadmap",
        `${proposal.summary} ${proposal.changes.join(" · ")}`,
        "reroute_roadmap",
        {
          milestones: proposal.milestones,
        }
      )
    );
    emit("Planner", "Proposed a new route", proposal.summary);
  } else {
    emit(
      "Planner",
      "Roadmap check",
      slipped.length > 0
        ? "Reroute already awaiting your approval."
        : "On track — no slipped milestones."
    );
  }

  // 2. Scout: explainable catalog matching (+ optional live Google Search).
  const known = new Set(profile.opportunities.map((o) => o.id));
  const matches = matchOpportunities(profile, getAllKnowledge(), today, 6).filter(
    (m) => !known.has(m.item.id)
  );
  const newOpportunities = matches.slice(0, 3).map(toOpportunity);
  if (newOpportunities.length > 0) {
    emit(
      "Scout",
      `Matched ${newOpportunities.length} opportunities`,
      newOpportunities.map((o) => `${o.title} (${o.matchScore}%)`).join(" · ")
    );
    const top = newOpportunities[0];
    newApprovals.push(
      approval("Scout", `Shortlist ${top.title}`, top.matchReason, "apply_opportunity", {
        opportunityId: top.id,
      })
    );
  } else {
    emit("Scout", "Catalog scan", "No new matches in the curated catalog this week.");
  }

  let liveLeads: LiveLead[] = [];
  let liveSummary = "";
  if (req.liveSearch) {
    try {
      const live = await scoutLive(profile);
      liveLeads = live.leads;
      liveSummary = live.summary;
      emit(
        "Scout",
        "Live Google Search scan",
        `${liveLeads.length} live sources found via Search grounding.`
      );
    } catch (err) {
      logError("agent:scoutLive", err);
      emit(
        "Scout",
        "Live scan skipped",
        "Live search was unavailable; catalog matches are still valid."
      );
    }
  }

  // 3. Planner: this week's plan.
  const weeklyPlan = await planWeek(profile, newOpportunities, today);
  emit("Planner", "Weekly plan ready", `${weeklyPlan.focus} (${weeklyPlan.tasks.length} tasks)`);

  // 4. Advocate: notify on Telegram if linked.
  let telegram: TelegramStatus = "not-linked";
  if (profile.telegramChatId) {
    try {
      const sent = await sendTelegramMessage(
        profile.telegramChatId,
        buildDigest({
          name: profile.name,
          approvals: newApprovals,
          opportunities: newOpportunities,
          plan: weeklyPlan,
        })
      );
      telegram = sent ? "sent" : "not-configured";
    } catch (err) {
      logError("agent:telegram", err);
      telegram = "failed";
    }
  }
  emit(
    "Advocate",
    telegram === "sent" ? "Telegram digest sent" : "Digest ready",
    telegram === "sent"
      ? "Sent your weekly summary to Telegram. Approvals wait for you in the app."
      : "Link Telegram to get this summary on your phone."
  );

  emit("Orchestrator", "Cycle complete", `${newApprovals.length} decision(s) waiting for you.`);
  return {
    ok: true,
    events,
    weeklyPlan,
    newOpportunities,
    newApprovals,
    liveLeads,
    liveSummary,
    telegram,
  };
}
