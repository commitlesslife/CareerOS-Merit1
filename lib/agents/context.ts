import { asData } from "@/lib/ai-helpers";
import { matchOpportunities } from "@/lib/features/agent/matching";
import { formatReferenceKnowledge } from "@/lib/features/futures/prompts";
import { formatProfileBrief, formatSkills, toProfileBrief } from "@/lib/features/profile-brief";
import { getAllKnowledge, searchKnowledge } from "@/lib/knowledge";
import type { StudentProfile } from "@/lib/types";

/**
 * Builds the chat prompt with pre-fetched context (profile, skills, roadmap,
 * opportunity matches and relevant knowledge — i.e. RAG), so the agent can
 * usually answer in one model call and reserve tool calls for actions.
 */
export function buildChatPrompt(profile: StudentProfile, question: string, today: string): string {
  const upcoming = profile.roadmap.milestones
    .filter((m) => m.status !== "done")
    .slice(0, 5)
    .map((m) => `- [${m.status}] due ${m.dueDate}: ${m.title}`)
    .join("\n");
  const matches = matchOpportunities(profile, getAllKnowledge(), today, 5)
    .map((m) => `- ${m.item.title} (${m.type}, ${m.score}% match): ${m.reasons.join("; ")}`)
    .join("\n");

  return [
    formatProfileBrief(toProfileBrief(profile)),
    asData("student_skills", formatSkills(profile.skills)),
    asData("chosen_path", profile.chosenPath || "still exploring"),
    asData("roadmap", upcoming || "no roadmap yet"),
    asData("opportunity_matches", matches || "no eligible matches in the catalog"),
    formatReferenceKnowledge(searchKnowledge(question, [], 4)),
    `Today is ${today}.`,
    asData("user_prompt", question),
  ]
    .filter(Boolean)
    .join("\n");
}
