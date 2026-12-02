import { Type } from "@google/genai";
import { z } from "zod";
import { AgentNameSchema, ApprovalActionTypeSchema } from "@/lib/schemas";
import type { PendingApproval } from "@/lib/types";
import type { AgentTool } from "../types";
import { parseToolArgs } from "./args";

const UpdateProfileArgsSchema = z.object({
  goals: z.string().max(4000).optional(),
  chosenPath: z.string().max(500).optional(),
  branch: z.string().max(500).optional(),
  interests: z.array(z.string().max(500)).max(50).optional(),
});

const AddActivityArgsSchema = z.object({
  agent: AgentNameSchema.optional(),
  action: z.string().trim().min(1).max(500),
  detail: z.string().max(4000).default(""),
});

const ProposeApprovalArgsSchema = z.object({
  title: z.string().trim().min(1).max(500),
  description: z.string().max(4000).default(""),
  actionType: ApprovalActionTypeSchema.optional().default("other"),
});

export const getProfileTool: AgentTool = {
  name: "getProfile",
  declaration: {
    name: "getProfile",
    description: "Read the current student's full profile, goals, skills, and roadmap.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  execute: (_args, ctx) => {
    return { profile: ctx.getProfile() };
  },
};

export const updateProfileTool: AgentTool = {
  name: "updateProfile",
  declaration: {
    name: "updateProfile",
    description:
      "Update allowed fields on the student's profile such as goals, chosenPath, branch, or interests.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        goals: { type: Type.STRING, description: "Updated career goals." },
        chosenPath: { type: Type.STRING, description: "Selected career track." },
        branch: { type: Type.STRING, description: "Stream or academic branch." },
        interests: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Updated list of interests.",
        },
      },
    },
  },
  execute: (args, ctx) => {
    const parsed = parseToolArgs(UpdateProfileArgsSchema, args, "updateProfile");
    if (!parsed.ok) return parsed.failure;
    const { goals, chosenPath, branch, interests } = parsed.data;
    ctx.setProfile({
      ...ctx.getProfile(),
      ...(goals !== undefined ? { goals } : {}),
      ...(chosenPath !== undefined ? { chosenPath } : {}),
      ...(branch !== undefined ? { branch } : {}),
      ...(interests !== undefined ? { interests } : {}),
    });
    return { ok: true, updatedFields: Object.keys(parsed.data) };
  },
};

export const addActivityTool: AgentTool = {
  name: "addActivity",
  declaration: {
    name: "addActivity",
    description: "Append a visible activity log entry to the student's CareerOS feed.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        agent: {
          type: Type.STRING,
          description: "Agent name: Explorer, Planner, Scout, Advocate, or Orchestrator.",
        },
        action: { type: Type.STRING, description: "Short action headline." },
        detail: { type: Type.STRING, description: "Human-readable detail of what happened." },
      },
      required: ["action", "detail"],
    },
  },
  execute: (args, ctx) => {
    const parsed = parseToolArgs(AddActivityArgsSchema, args, "addActivity");
    if (!parsed.ok) return parsed.failure;
    const event = ctx.pushEvent({
      agent: parsed.data.agent ?? ctx.defaultAgent,
      action: parsed.data.action,
      detail: parsed.data.detail,
    });
    return { ok: true, event };
  },
};

export const proposeApprovalTool: AgentTool = {
  name: "proposeApproval",
  declaration: {
    name: "proposeApproval",
    description: "Queue a proposed action that requires the student's explicit approval.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Short title of the proposed action." },
        description: { type: Type.STRING, description: "Why this action is recommended." },
        actionType: {
          type: Type.STRING,
          description:
            "One of: reroute_roadmap, apply_opportunity, send_telegram, update_goal, other.",
        },
      },
      required: ["title", "description"],
    },
  },
  execute: (args, ctx) => {
    const parsed = parseToolArgs(ProposeApprovalArgsSchema, args, "proposeApproval");
    if (!parsed.ok) return parsed.failure;
    const current = ctx.getProfile();
    const approval: PendingApproval = {
      id: `app-${crypto.randomUUID()}`,
      agent: ctx.defaultAgent,
      title: parsed.data.title,
      description: parsed.data.description,
      actionType: parsed.data.actionType,
      createdAt: new Date().toISOString(),
      status: "pending",
    };
    ctx.setProfile({
      ...current,
      pendingApprovals: [approval, ...current.pendingApprovals].slice(0, 50),
    });
    ctx.pushEvent({
      agent: ctx.defaultAgent,
      action: "Proposed approval",
      detail: approval.title,
    });
    return { ok: true, approval };
  },
};
