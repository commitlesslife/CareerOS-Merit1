import { asData } from "@/lib/ai-helpers";
import { agentInstruction } from "@/lib/agents/team";
import { formatProfileBrief, toProfileBrief } from "@/lib/features/profile-brief";
import { formatUpcomingMilestones } from "@/lib/features/roadmap/milestones";
import type { Opportunity, StudentProfile } from "@/lib/types";

/** Planner's task in the weekly cycle. */
export const PLANNER_WEEKLY_SYSTEM = agentInstruction(
  "Planner",
  `Write this week's action plan: 3–5 concrete tasks (each doable in 30–120 minutes) that move the student toward their chosen path, using their roadmap and the opportunities Scout found. Tasks start with a verb. Never invent URLs.`
);

/** Scout's task when live Google Search is switched on. */
export const SCOUT_LIVE_SYSTEM = agentInstruction(
  "Scout",
  `Search for currently open or upcoming opportunities in India (next ~60 days) that fit the student. Reply in at most 5 short bullet lines: name — who it's for — why it fits. Do not write URLs; sources are attached automatically.`
);

/** The weekly-plan prompt: the student, their route and this week's matches. */
export function buildWeeklyPlanPrompt(
  profile: StudentProfile,
  opportunities: readonly Opportunity[],
  today: string
): string {
  const opps = opportunities
    .map((o) => `- ${o.title} (${o.type}, ${o.window ?? `deadline ${o.deadline}`})`)
    .join("\n");
  return `${formatProfileBrief(toProfileBrief(profile))}
${asData("chosen_path", profile.chosenPath || "still exploring")}
${asData("roadmap", formatUpcomingMilestones(profile.roadmap.milestones, 4) || "no roadmap yet")}
${asData("opportunities", opps || "none this week")}
Today is ${today}. Write this week's focus (one line) and 3–5 tasks.`;
}

/** The live-search request: the student's stage, interests and path. */
export function buildScoutLivePrompt(profile: StudentProfile): string {
  const stage = toProfileBrief(profile).educationLevel;
  const interests = [...profile.interests, ...profile.skills.map((s) => s.name)]
    .slice(0, 8)
    .join(", ");
  return `Find hackathons, competitions, open-source programmes, internships, scholarships or events in India open to a ${stage} student interested in: ${interests || "general"}. Chosen path: ${profile.chosenPath || "exploring"}.`;
}
