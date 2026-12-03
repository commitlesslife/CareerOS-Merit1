import { asData } from "@/lib/ai-helpers";
import { matchOpportunities } from "@/lib/features/agent/matching";
import { formatReferenceKnowledge } from "@/lib/features/futures/prompts";
import { formatProfileBrief, formatSkills, toProfileBrief } from "@/lib/features/profile-brief";
import { formatUpcomingMilestones } from "@/lib/features/roadmap/milestones";
import { getAllKnowledge, searchKnowledge } from "@/lib/knowledge";
import type { StudentProfile } from "@/lib/types";
import type { ChatTurn } from "./chat-schemas";

export interface ChatPromptInput {
  profile: StudentProfile;
  question: string;
  /** Earlier messages in this conversation, oldest first. */
  history: readonly ChatTurn[];
  today: string;
}

function formatHistory(history: readonly ChatTurn[]): string {
  if (history.length === 0) return "";
  const lines = history.map((t) => `${t.role === "student" ? "Student" : "Agent"}: ${t.text}`);
  return asData("conversation_so_far", lines.join("\n"));
}

/**
 * Builds the chat prompt with pre-fetched context (profile, skills, roadmap,
 * opportunity matches and relevant knowledge — i.e. RAG) and the recent conversation,
 * so the agent can usually answer in one model call and reserve tool calls for actions.
 */
export function buildChatPrompt({ profile, question, history, today }: ChatPromptInput): string {
  const upcoming = formatUpcomingMilestones(profile.roadmap.milestones, 5);
  const matches = matchOpportunities(profile, getAllKnowledge(), today, 5)
    .map((m) =>
      [`- ${m.item.title} (${m.type}, ${m.score}% match): ${m.reasons.join("; ")}`, m.item.window]
        .filter(Boolean)
        .join(" ")
    )
    .join("\n");

  return [
    formatProfileBrief(toProfileBrief(profile)),
    asData("student_skills", formatSkills(profile.skills)),
    asData("chosen_path", profile.chosenPath || "still exploring"),
    asData("roadmap", upcoming || "no roadmap yet"),
    asData("opportunity_matches", matches || "no eligible matches in the catalog"),
    formatReferenceKnowledge(searchKnowledge(question, [], 4)),
    `Today is ${today}.`,
    formatHistory(history),
    asData("user_prompt", question),
  ]
    .filter(Boolean)
    .join("\n");
}
