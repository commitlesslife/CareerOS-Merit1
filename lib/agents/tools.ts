import { Type } from "@google/genai";
import { z } from "zod";
import { matchOpportunities } from "@/lib/features/agent/matching";
import { todayIso } from "@/lib/features/roadmap/milestones";
import { getAllKnowledge, searchKnowledge } from "@/lib/knowledge";
import { AgentNameSchema, ApprovalActionTypeSchema, MilestoneStatusSchema } from "@/lib/schemas";
import type { PendingApproval } from "@/lib/types";
import type { AgentTool } from "./types";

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

const UpdateMilestoneArgsSchema = z.object({
  id: z.string().trim().min(1).max(500),
  status: MilestoneStatusSchema,
});

const SearchKnowledgeArgsSchema = z.object({
  query: z.string().max(500).default(""),
  tags: z.array(z.string().max(80)).max(20).optional(),
});

const SearchOpportunitiesArgsSchema = z.object({
  query: z.string().max(500).default(""),
});

const getProfileTool: AgentTool = {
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

const updateProfileTool: AgentTool = {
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
    const parsed = UpdateProfileArgsSchema.safeParse(args);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid updateProfile args" };
    }
    const current = ctx.getProfile();
    const next = {
      ...current,
      ...(parsed.data.goals !== undefined ? { goals: parsed.data.goals } : {}),
      ...(parsed.data.chosenPath !== undefined ? { chosenPath: parsed.data.chosenPath } : {}),
      ...(parsed.data.branch !== undefined ? { branch: parsed.data.branch } : {}),
      ...(parsed.data.interests !== undefined ? { interests: parsed.data.interests } : {}),
    };
    ctx.setProfile(next);
    return { ok: true, updatedFields: Object.keys(parsed.data) };
  },
};

const addActivityTool: AgentTool = {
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
    const parsed = AddActivityArgsSchema.safeParse(args);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid addActivity args" };
    }
    const event = ctx.pushEvent({
      agent: parsed.data.agent ?? ctx.defaultAgent,
      action: parsed.data.action,
      detail: parsed.data.detail,
    });
    return { ok: true, event };
  },
};

const proposeApprovalTool: AgentTool = {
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
    const parsed = ProposeApprovalArgsSchema.safeParse(args);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid proposeApproval args",
      };
    }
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

const getMilestonesTool: AgentTool = {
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

const updateMilestoneTool: AgentTool = {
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
    const parsed = UpdateMilestoneArgsSchema.safeParse(args);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid updateMilestone args",
      };
    }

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

const searchKnowledgeTool: AgentTool = {
  name: "searchKnowledge",
  declaration: {
    name: "searchKnowledge",
    description: "Search curated Indian streams, exams, careers, and opportunities.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: "Search keywords." },
        tags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Optional tag filters.",
        },
      },
      required: ["query"],
    },
  },
  execute: (args) => {
    const parsed = SearchKnowledgeArgsSchema.safeParse(args);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid searchKnowledge args",
      };
    }
    const hits = searchKnowledge(parsed.data.query, parsed.data.tags ?? [], 5).map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      eligibility: item.eligibility,
      deadline: item.deadline,
    }));
    return { results: hits };
  },
};

const searchOpportunitiesTool: AgentTool = {
  name: "searchOpportunities",
  declaration: {
    name: "searchOpportunities",
    description:
      "Find hackathons, internships, scholarships and fellowships the student is eligible for, ranked by an explainable match score. Optional query narrows results by keyword.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "Optional keyword, e.g. hackathon or scholarship.",
        },
      },
    },
  },
  execute: (args, ctx) => {
    const parsed = SearchOpportunitiesArgsSchema.safeParse(args);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid searchOpportunities args",
      };
    }
    const keyword = parsed.data.query?.toLowerCase().trim() ?? "";
    const matches = matchOpportunities(ctx.getProfile(), getAllKnowledge(), todayIso(), 10)
      .filter(
        (m) =>
          !keyword ||
          m.item.tags.some((t) => keyword.includes(t)) ||
          m.item.title.toLowerCase().includes(keyword)
      )
      .slice(0, 5);
    return {
      opportunities: matches.map((m) => ({
        id: m.item.id,
        title: m.item.title,
        type: m.type,
        matchScore: m.score,
        why: m.reasons,
        deadline: m.item.deadline,
        eligibility: m.item.eligibility,
      })),
    };
  },
};

export const TOOL_REGISTRY: Record<string, AgentTool> = {
  getProfile: getProfileTool,
  updateProfile: updateProfileTool,
  addActivity: addActivityTool,
  proposeApproval: proposeApprovalTool,
  getMilestones: getMilestonesTool,
  updateMilestone: updateMilestoneTool,
  searchKnowledge: searchKnowledgeTool,
  searchOpportunities: searchOpportunitiesTool,
};
