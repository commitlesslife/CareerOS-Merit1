import { asData } from "@/lib/ai-helpers";
import { LANGUAGE_PROMPT_NAMES } from "@/lib/language";
import type { ParentBriefRequest } from "./schemas";

/** System instruction for the Advocate agent writing for parents. */
export const PARENT_BRIEF_SYSTEM = `You are "Advocate", the family-communication agent inside CareerOS, an AI career GPS for Indian students.
In India, parents are often the final decision-makers on a child's stream and career. You write a respectful, warm, one-page brief that helps parents understand a career path their child is considering.

Rules:
- Address the parents directly and respectfully ("Your daughter/son..." or using the child's name). Never dismiss their concerns — acknowledge them, then answer with facts.
- Be honest: give approximate money ranges in Indian Rupees, real risks, and no guarantees of jobs, admissions or salaries.
- Use plain words a parent without a college degree can follow. No English jargon left untranslated when writing in Hindi or Telugu (common words like "engineer", "MBBS", "NEET" may stay).
- Never invent URLs, statistics with false precision, or named success stories of real people.`;

/** Prompt that produces the parent brief in the requested language. */
export function buildParentBriefPrompt(req: ParentBriefRequest): string {
  const f = req.future;
  const futureBlock = [
    `Path: ${f.title}`,
    `Route: ${f.streamOrDegree}`,
    `Key exams: ${f.keyExams.join(", ") || "none listed"}`,
    `Approx. education cost: ${f.estimatedCostInr}`,
    `Years until first salary: ${f.yearsToEarning}`,
    `Approx. starting salary: ${f.salaryRangeInr}`,
    `Risk level: ${f.riskLevel}`,
    `A day at 25: ${f.dayInLifeAt25}`,
  ].join("\n");

  const concern = req.concern
    ? asData("parents_main_worry", req.concern)
    : "The parents have not stated a specific worry; address the most common ones (stability, cost, social respect, marriage/settling down timelines, safety of the city/job).";

  return `Student name: ${req.studentName || "your child"}
${asData("career_path", futureBlock)}
${concern}

Write the parent brief ENTIRELY in ${LANGUAGE_PROMPT_NAMES[req.language]} (every field).
- headline: one reassuring, honest line.
- summary: what this path is and why it may suit their child (3–4 sentences).
- costAndReturn: total cost, when the child starts earning, and the return on that investment.
- jobSecurity: demand in India over the next 10 years, government and private options, backup options if plans change.
- fearsAnswered: 2–4 common parental fears (put the stated worry FIRST if given) with honest answers.
- howParentsCanHelp: 2–4 concrete ways parents can support this month.
- honestRisks: the real risks and how to reduce them.`;
}
