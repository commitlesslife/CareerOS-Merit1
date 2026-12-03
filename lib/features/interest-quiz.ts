/**
 * A one-minute interest quiz based on Holland's RIASEC model, the interest framework
 * most career counsellors use. Each "that's me" statement points to one of six interest
 * types; the top types suggest interests, strengths and subjects for the profile.
 */
export type InterestType =
  "realistic" | "investigative" | "artistic" | "social" | "enterprising" | "conventional";

export interface InterestTypeInfo {
  /** Plain-language name, with the RIASEC name alongside. */
  label: string;
  riasec: string;
  description: string;
  interests: string[];
  strengths: string[];
  subjects: string[];
}

export const INTEREST_TYPES: Record<InterestType, InterestTypeInfo> = {
  realistic: {
    label: "Builder",
    riasec: "Realistic",
    description: "You like making and fixing real things with your hands and tools.",
    interests: ["Building things"],
    strengths: ["Calm under pressure"],
    subjects: ["Physics"],
  },
  investigative: {
    label: "Thinker",
    riasec: "Investigative",
    description: "You like puzzles, experiments and finding out how things work.",
    interests: ["Science experiments", "Maths puzzles"],
    strengths: ["Curious", "Logical thinking"],
    subjects: ["Mathematics"],
  },
  artistic: {
    label: "Creator",
    riasec: "Artistic",
    description: "You like expressing ideas through art, design, writing or music.",
    interests: ["Drawing & art", "Writing"],
    strengths: ["Creative"],
    subjects: ["Art"],
  },
  social: {
    label: "Helper",
    riasec: "Social",
    description: "You like teaching, caring for and working with people.",
    interests: ["Helping people"],
    strengths: ["Good with people", "Patient"],
    subjects: ["Biology"],
  },
  enterprising: {
    label: "Persuader",
    riasec: "Enterprising",
    description: "You like leading, convincing people and starting things.",
    interests: ["Business", "Debating"],
    strengths: ["Leadership"],
    subjects: ["Economics"],
  },
  conventional: {
    label: "Organiser",
    riasec: "Conventional",
    description: "You like order, numbers and getting the details right.",
    interests: ["Money & finance"],
    strengths: ["Detail-oriented"],
    subjects: ["Computer Science"],
  },
};

export interface QuizStatement {
  id: string;
  text: string;
  type: InterestType;
}

/** Two statements per type, mixed so neighbouring statements test different types. */
export const QUIZ_STATEMENTS: readonly QuizStatement[] = [
  { id: "fix", text: "I like taking things apart to see how they work.", type: "realistic" },
  { id: "why", text: "I keep asking why something happens.", type: "investigative" },
  { id: "draw", text: "I lose track of time drawing, writing or making music.", type: "artistic" },
  { id: "teach", text: "Friends come to me when they need help or advice.", type: "social" },
  { id: "lead", text: "I like being in charge of a group project.", type: "enterprising" },
  { id: "plan", text: "I like making lists, plans and timetables.", type: "conventional" },
  {
    id: "outdoor",
    text: "I would rather build or repair something than read about it.",
    type: "realistic",
  },
  { id: "puzzle", text: "I enjoy maths puzzles or science experiments.", type: "investigative" },
  { id: "design", text: "I notice how things look and like to redesign them.", type: "artistic" },
  { id: "care", text: "I would enjoy a job caring for or teaching people.", type: "social" },
  { id: "sell", text: "I could convince people to try my idea or product.", type: "enterprising" },
  {
    id: "numbers",
    text: "I like keeping accounts or data neat and correct.",
    type: "conventional",
  },
];

export interface QuizResult {
  /** Top types, strongest first; empty when nothing was ticked. */
  types: InterestType[];
  interests: string[];
  strengths: string[];
  subjects: string[];
}

const unique = (values: string[]) => [...new Set(values)];

/** Counts ticked statements per type and returns the strongest types and what they suggest. */
export function scoreInterestQuiz(ticked: ReadonlySet<string>, top = 2): QuizResult {
  const counts = new Map<InterestType, number>();
  for (const s of QUIZ_STATEMENTS) {
    if (ticked.has(s.id)) counts.set(s.type, (counts.get(s.type) ?? 0) + 1);
  }
  const order = Object.keys(INTEREST_TYPES) as InterestType[];
  const types = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || order.indexOf(a[0]) - order.indexOf(b[0]))
    .slice(0, top)
    .map(([type]) => type);
  const info = types.map((t) => INTEREST_TYPES[t]);
  return {
    types,
    interests: unique(info.flatMap((i) => i.interests)),
    strengths: unique(info.flatMap((i) => i.strengths)),
    subjects: unique(info.flatMap((i) => i.subjects)),
  };
}

/** Adds suggestions to what the student already picked, without duplicates or going over `max`. */
export function mergeChoices(current: readonly string[], added: readonly string[], max = 10) {
  const seen = new Set(current.map((c) => c.toLowerCase()));
  const extra = added.filter((a) => !seen.has(a.toLowerCase()));
  return [...current, ...extra].slice(0, Math.max(max, current.length));
}
