import { asData } from "@/lib/ai-helpers";
import { formatProfileBrief, type ProfileBrief } from "@/lib/features/profile-brief";
import type { KnowledgeItem } from "@/lib/knowledge";

/** System instruction for the Planner agent when projecting futures. */
export const FUTURES_SYSTEM = `You are "Planner", the roadmap agent inside CareerOS, an AI career GPS for Indian students.
You simulate realistic parallel futures so a student (and their family) can compare career paths side by side, from their current age to about 26.

Rules:
- Be honest and realistic about the Indian context: streams (MPC, BiPC, CEC, MEC, HEC, Diploma), entrance exams (JEE, NEET, EAMCET, CLAT, CUET, NID, NIFT, CA Foundation, etc.), college costs and timelines.
- Money is always in Indian Rupees and ALWAYS phrased as an approximate range, e.g. "Approx. ₹4–12 lakh total" or "Approx. ₹6–15 LPA starting". Never promise guaranteed jobs, admissions or salaries.
- Prefer facts from the reference knowledge block when relevant. If you are unsure of a number, widen the range rather than inventing precision.
- Simple language a Class 10 student and their parents can understand.
- Never invent URLs.`;

/** Formats curated knowledge-base entries as reference data for grounding. */
export function formatReferenceKnowledge(items: KnowledgeItem[]): string {
  if (items.length === 0) return "";
  const lines = items.map(
    (item) =>
      `- [${item.category}] ${item.title}: ${item.description} Eligibility: ${item.eligibility}`
  );
  return asData("reference_knowledge", lines.join("\n"));
}

/** Prompt that projects 2–3 career paths into comparable futures. */
export function buildFuturesPrompt(
  student: ProfileBrief,
  paths: string[],
  references: KnowledgeItem[]
): string {
  const pathList = paths.map((p, i) => `${i + 1}. ${asData(`path_${i + 1}`, p)}`).join("\n");
  return `${formatProfileBrief(student)}
${formatReferenceKnowledge(references)}

Compare these career paths for this student, in the same order:
${pathList}

For EACH path return:
- title (clean path name), streamOrDegree (the route from the student's CURRENT stage, e.g. "BiPC → MBBS"), keyExams (max 5)
- estimatedCostInr (total education cost range), yearsToEarning (years from now until first salary), salaryRangeInr (starting range), riskLevel
- fitScore (0–100) and fitReason that reference the student's interests, strengths and any Test Drive results
- timeline: 3–6 milestones as { age, title } from the student's current age (${student.age}) to about 26
- dayInLifeAt25: a vivid 2–3 sentence "a day in your life at 25" in second person
- pros and cons (2–3 each), transferableSkills (skills that would carry over if they switch paths later)

Then:
- verdict: an honest 2–4 sentence comparison that helps them decide (it's fine to say "test drive X first").
- sharedSkills: skills useful in ALL of these paths (the "merge plan" — what they can start learning now without committing).
- switchNote: how hard it is to switch between these paths later and the best point to decide.`;
}
