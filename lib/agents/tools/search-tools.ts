import { Type } from "@google/genai";
import { z } from "zod";
import { matchOpportunities, type OpportunityMatch } from "@/lib/features/agent/matching";
import { todayIso } from "@/lib/features/roadmap/milestones";
import { getAllKnowledge, searchKnowledge } from "@/lib/knowledge";
import type { AgentTool } from "../types";
import { parseToolArgs } from "./args";

const SearchKnowledgeArgsSchema = z.object({
  query: z.string().max(500).default(""),
  tags: z.array(z.string().max(80)).max(20).optional(),
});

const SearchOpportunitiesArgsSchema = z.object({
  query: z.string().max(500).default(""),
});

/** Keyword filter for ranked matches; an empty keyword keeps everything. */
function matchesKeyword(match: OpportunityMatch, keyword: string): boolean {
  if (!keyword) return true;
  return (
    match.item.tags.some((t) => keyword.includes(t)) ||
    match.item.title.toLowerCase().includes(keyword)
  );
}

export const searchKnowledgeTool: AgentTool = {
  name: "searchKnowledge",
  declaration: {
    name: "searchKnowledge",
    description:
      "Search curated Indian streams, exams, careers, opportunities, courses and certifications.",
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
    const parsed = parseToolArgs(SearchKnowledgeArgsSchema, args, "searchKnowledge");
    if (!parsed.ok) return parsed.failure;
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

export const searchOpportunitiesTool: AgentTool = {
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
    const parsed = parseToolArgs(SearchOpportunitiesArgsSchema, args, "searchOpportunities");
    if (!parsed.ok) return parsed.failure;
    const keyword = parsed.data.query.toLowerCase().trim();
    const matches = matchOpportunities(ctx.getProfile(), getAllKnowledge(), todayIso(), 10)
      .filter((m) => matchesKeyword(m, keyword))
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
