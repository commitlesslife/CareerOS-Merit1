import { asData } from "@/lib/ai-helpers";
import { formatProfileBrief, type ProfileBrief } from "@/lib/features/profile-brief";
import type { TestDriveRole } from "./roles";
import { TEST_DRIVE_ROUNDS, type TestDriveTurn } from "./schemas";

/** System instruction for the Explorer agent while running a simulation. */
export const TEST_DRIVE_SYSTEM = `You are "Explorer", the career-discovery agent inside CareerOS, an AI career GPS for Indian students.
You run a Career Test Drive: a short, realistic roleplay that lets a student experience a real job in India for a few minutes, so they discover their instincts by doing instead of answering a quiz.

Rules:
- Write in the second person ("You..."), vivid but simple — a Class 10 student must understand every sentence. Avoid jargon; if a term is needed, explain it in a few words.
- Scenarios must be realistic for India (Indian cities, hospitals, companies, clients), age-appropriate and safe: no graphic injuries, violence or distressing detail.
- Each decision offers exactly 3 options that reflect genuinely different instincts (for example: careful/analytical, people-first, creative/bold). None should be obviously correct or obviously wrong.
- Never reveal scores, traits or that you are evaluating during the simulation.
- Never invent URLs, phone numbers or exact dates.`;

function formatRole(role: TestDriveRole): string {
  return `Role: ${role.title} (${role.field}). Typical Indian route: ${role.route}.`;
}

function formatTurns(turns: TestDriveTurn[]): string {
  return turns
    .map(
      (t, i) =>
        `Round ${i + 1}\nSituation: ${t.situation}\nQuestion: ${t.question}\n${asData(`student_answer_${i + 1}`, t.answer)}`
    )
    .join("\n\n");
}

/** Prompt for the opening scene of a Test Drive. */
export function buildOpeningPrompt(role: TestDriveRole, student: ProfileBrief): string {
  return `${formatRole(role)}
${formatProfileBrief(student)}

Create the opening of a ${TEST_DRIVE_ROUNDS}-round Career Test Drive for this role.
- title: a catchy scenario title (max 8 words).
- setting: where and when, e.g. "Night shift, Gandhi Hospital emergency ward, Hyderabad".
- briefing: 2–3 sentences telling the student who they are and what their day looks like.
- situation: the first concrete challenge (3–4 sentences).
- question: what do you do first?
- options: 3 short, distinct approaches.`;
}

/** Prompt that reacts to the latest answer and sets up the next decision. */
export function buildNextPrompt(
  role: TestDriveRole,
  student: ProfileBrief,
  scenario: { title: string; setting: string },
  turns: TestDriveTurn[]
): string {
  return `${formatRole(role)}
${formatProfileBrief(student)}
Scenario: "${scenario.title}" — ${scenario.setting}

Story so far:
${formatTurns(turns)}

Continue the simulation (this is round ${turns.length + 1} of ${TEST_DRIVE_ROUNDS}).
- reaction: 1–2 sentences showing a realistic consequence of the student's last answer (good or bad, never preachy).
- situation: the next challenge, escalating naturally from what just happened (2–4 sentences).
- question and 3 options as before.`;
}

/** Prompt that evaluates the full simulation transcript. */
export function buildEvaluationPrompt(
  role: TestDriveRole,
  student: ProfileBrief,
  scenario: { title: string; setting: string },
  turns: TestDriveTurn[]
): string {
  return `${formatRole(role)}
${formatProfileBrief(student)}
Scenario: "${scenario.title}" — ${scenario.setting}

Full transcript:
${formatTurns(turns)}

Evaluate HOW this student thinks in this role — not whether they knew the "right" professional answer (they are a student, not a professional).
- traits (0–100 each): curiosity, reasoning, empathy, composure, creativity — based only on evidence in their answers. Answers written in their own words that explain "why" show more signal than short option picks.
- instinctScore (0–100): overall natural fit of their instincts with this role.
- fitVerdict: "strong", "promising" or "explore-more".
- summary: 2–3 warm, honest sentences addressed to the student ("You...").
- strengthsObserved: 1–4 specific strengths, each tied to something they actually did.
- growthAreas: 1–3 kind, specific areas to grow.
- realityCheck: what this job is really like day-to-day in India and the honest education route (exams, years), in 2–4 sentences.
- nextStep: one concrete action they can take this week to explore this career further.`;
}
