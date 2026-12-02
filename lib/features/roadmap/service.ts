import "server-only";
import { generateJSON } from "@/lib/gemini";
import type { Milestone } from "@/lib/types";
import { addDays, todayIso } from "./milestones";
import { buildReroutePrompt, buildRoadmapPrompt, ROADMAP_SYSTEM } from "./prompts";
import {
  ReroutePlanSchema,
  RoadmapPlanSchema,
  type PlannedMilestone,
  type RerouteProposal,
  type RoadmapRequest,
  type RoadmapResponse,
} from "./schemas";

/** Converts AI-relative milestones into dated roadmap milestones. */
export function toDatedMilestones(planned: PlannedMilestone[], today: string): Milestone[] {
  return planned
    .map((p) => ({
      id: `m-${crypto.randomUUID()}`,
      title: p.title,
      dueDate: addDays(today, p.weeksFromNow * 7),
      status: "todo" as const,
      skills: p.skills,
      kind: p.kind,
    }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

type RerouteInput = Extract<RoadmapRequest, { action: "reroute" }>;

/** Asks the Planner agent for a rerouted plan; nothing is applied until the student approves. */
export async function proposeReroute(
  req: Omit<RerouteInput, "action">,
  today = todayIso()
): Promise<RerouteProposal> {
  const plan = await generateJSON(
    buildReroutePrompt(req.student, req.chosenPath, req.skills, req.milestones, today),
    ReroutePlanSchema,
    { systemInstruction: ROADMAP_SYSTEM }
  );
  return {
    summary: plan.summary,
    changes: plan.changes,
    milestones: toDatedMilestones(plan.milestones, today),
  };
}

/** Generates a new roadmap or a reroute proposal. */
export async function runRoadmapAction(req: RoadmapRequest): Promise<RoadmapResponse> {
  const today = todayIso();
  if (req.action === "generate") {
    const plan = await generateJSON(
      buildRoadmapPrompt(req.student, req.chosenPath, req.skills),
      RoadmapPlanSchema,
      { systemInstruction: ROADMAP_SYSTEM }
    );
    return {
      ok: true,
      kind: "generated",
      summary: plan.summary,
      milestones: toDatedMilestones(plan.milestones, today),
    };
  }
  return { ok: true, kind: "reroute", proposal: await proposeReroute(req, today) };
}
