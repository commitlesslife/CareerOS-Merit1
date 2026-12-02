import { Type } from "@google/genai";
import { z } from "zod";
import { MilestoneStatusSchema } from "@/lib/schemas";
import type { AgentTool } from "../types";
import { parseToolArgs } from "./args";

const UpdateMilestoneArgsSchema = z.object({
  id: z.string().trim().min(1).max(500),
  status: MilestoneStatusSchema,
});

export const getMilestonesTool: AgentTool = {
  name: "getMilestones",
  declaration: {
    name: "getMilestones",
    description: "Return the student's current roadmap milestones.",
    parameters: { type: Type.OBJECT, properties: {} },
  },
  execute: (_args, ctx) => {
    return { milestones: ctx.getProfile().roadmap.milestones };
  },
};

export const updateMilestoneTool: AgentTool = {
  name: "updateMilestone",
  declaration: {
    name: "updateMilestone",
    description: "Update the status of an existing roadmap milestone.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "Milestone ID." },
        status: { type: Type.STRING, description: "One of: todo, done, missed." },
      },
      required: ["id", "status"],
    },
  },
  execute: (args, ctx) => {
    const parsed = parseToolArgs(UpdateMilestoneArgsSchema, args, "updateMilestone");
    if (!parsed.ok) return parsed.failure;

    const current = ctx.getProfile();
    const idx = current.roadmap.milestones.findIndex((m) => m.id === parsed.data.id);
    if (idx === -1) {
      return { ok: false, error: `Milestone not found: ${parsed.data.id}` };
    }

    const updatedMilestone = {
      ...current.roadmap.milestones[idx],
      status: parsed.data.status,
    };
    const nextMilestones = [...current.roadmap.milestones];
    nextMilestones[idx] = updatedMilestone;

    ctx.setProfile({
      ...current,
      roadmap: { milestones: nextMilestones },
    });

    ctx.pushEvent({
      agent: ctx.defaultAgent,
      action: "Updated milestone",
      detail: `${updatedMilestone.title} → ${updatedMilestone.status}`,
    });

    return { ok: true, milestone: updatedMilestone };
  },
};
