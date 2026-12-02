import { asData } from "@/lib/ai-helpers";
import { formatProfileBrief, formatSkills, type ProfileBrief } from "@/lib/features/profile-brief";
import type { Milestone, SkillNode } from "@/lib/types";

/** System instruction for the Planner agent when building or rerouting roadmaps. */
export const ROADMAP_SYSTEM = `You are "Planner", the roadmap agent inside CareerOS, an AI career GPS for Indian students.
You turn a chosen career path into a step-by-step, dated roadmap — and when life happens and milestones slip, you reroute like a GPS: no guilt, just the best new route.

Rules:
- Milestones are concrete and checkable ("Build and deploy a BMI calculator in Python", "Register for NEET UG"), never vague ("Learn biology").
- Respect the student's stage: a Class 10 student's roadmap is about stream choice, foundations, exploration and exams; a college student's is about skills, projects, internships and applications.
- Mix kinds: learn, build, apply, exam, explore. Include real Indian exams or programmes where relevant, without exact dates you are unsure of.
- Realistic load for a student with school/college: about one milestone every 2–4 weeks.
- Never invent URLs.`;

function context(
  student: ProfileBrief,
  chosenPath: string,
  skills: Pick<SkillNode, "name" | "level" | "verified">[]
) {
  return `${formatProfileBrief(student)}
${asData("chosen_path", chosenPath)}
${asData("student_skills", formatSkills(skills))}`;
}

/** Prompt for a fresh 5–8 milestone roadmap. */
export function buildRoadmapPrompt(
  student: ProfileBrief,
  chosenPath: string,
  skills: Pick<SkillNode, "name" | "level" | "verified">[]
): string {
  return `${context(student, chosenPath, skills)}

Create the roadmap for the next 3–12 months toward the chosen path.
- summary: 2 sentences on the strategy.
- milestones: 5–8 items in order, each with title, weeksFromNow (when it is due), up to 5 skills it builds, and kind.`;
}

/** Everything the Planner needs to recalculate a route: who the student is and their current roadmap. */
export interface RerouteContext {
  student: ProfileBrief;
  chosenPath: string;
  skills: Pick<SkillNode, "name" | "level" | "verified">[];
  milestones: Milestone[];
}

/** Prompt for rerouting after milestones slipped. */
export function buildReroutePrompt(input: RerouteContext, today: string): string {
  const { student, chosenPath, skills, milestones } = input;
  const lines = milestones.map((m) => `- [${m.status.toUpperCase()}] due ${m.dueDate}: ${m.title}`);
  return `${context(student, chosenPath, skills)}
Today is ${today}.
${asData("current_roadmap", lines.join("\n"))}

Some milestones were MISSED or are overdue. Recalculate the route for all work that is not DONE:
- Keep the goal; compress, reorder, split or drop milestones so the plan is achievable from today.
- Prioritise what unblocks the most later milestones; fold missed work into the new plan rather than just pushing dates.
- summary: 1–2 encouraging, honest sentences ("Recalculating…").
- changes: 1–5 short bullet descriptions of what changed and why.
- milestones: the new plan (2–8 items) for everything not yet done, with weeksFromNow counted from today.`;
}
