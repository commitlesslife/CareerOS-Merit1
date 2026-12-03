import type { KnowledgeItem } from "@/lib/knowledge";
import { OpportunityTypeSchema } from "@/lib/schemas";
import type { EducationLevel, Opportunity, OpportunityType, StudentProfile } from "@/lib/types";

/** A catalog item's type is the first of its tags that names one. */
const OPPORTUNITY_TYPES: readonly OpportunityType[] = OpportunityTypeSchema.options;

const DAY_MS = 86_400_000;

/** Stage tags that make a student eligible; college students also see "graduate" entries. */
export const STAGE_TAGS: Record<EducationLevel, string[]> = {
  class10: ["class10"],
  intermediate: ["intermediate", "class12"],
  undergrad: ["undergrad", "btech", "college"],
  graduate: ["graduate", "undergrad"],
};

export interface OpportunityMatch {
  item: KnowledgeItem;
  type: OpportunityType;
  score: number;
  reasons: string[];
}

function tokens(values: string[]): Set<string> {
  return new Set(
    values.flatMap((v) => v.toLowerCase().split(/[^a-z0-9+.#]+/)).filter((t) => t.length >= 2)
  );
}

function daysUntil(deadline: string, today: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return null;
  return Math.round(
    (Date.parse(`${deadline}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY_MS
  );
}

/** The profile fields matching reads; a Pick so callers can pass partial test profiles. */
type MatchProfile = Pick<
  StudentProfile,
  "educationLevel" | "interests" | "favouriteSubjects" | "strengths" | "skills" | "chosenPath"
>;

/** Profile data pre-tokenised once, so each catalog item is scored with cheap set lookups. */
interface StudentSignals {
  stageTags: string[];
  interests: Set<string>;
  verified: Set<string>;
  selfReported: Set<string>;
}

/** Points earned by one scoring rule, with the human-readable reasons behind them. */
interface ScorePart {
  points: number;
  reasons: string[];
}

const NO_POINTS: ScorePart = { points: 0, reasons: [] };

function studentSignals(profile: MatchProfile): StudentSignals {
  return {
    stageTags: STAGE_TAGS[profile.educationLevel],
    interests: tokens([...profile.interests, ...profile.favouriteSubjects, profile.chosenPath]),
    verified: tokens(profile.skills.filter((s) => s.verified).map((s) => s.name)),
    selfReported: tokens(profile.skills.filter((s) => !s.verified).map((s) => s.name)),
  };
}

/** Hard filters: an opportunity with a known type, open to the student's stage. Returns its type, or null. */
function eligibleType(
  item: KnowledgeItem,
  tags: string[],
  stageTags: string[]
): OpportunityType | null {
  if (item.category !== "opportunity") return null;
  const type = OPPORTUNITY_TYPES.find((t) => tags.includes(t));
  if (!type || !tags.some((t) => stageTags.includes(t))) return null;
  return type;
}

/** +12 per interest/subject tag, counting at most three tags. */
function interestPart(tags: string[], interests: Set<string>): ScorePart {
  const hits = tags.filter((t) => interests.has(t)).slice(0, 3);
  if (hits.length === 0) return NO_POINTS;
  return { points: hits.length * 12, reasons: [`Matches your interest in ${hits.join(", ")}`] };
}

/** Verified skills are worth more than self-reported ones; the total is capped at 30. */
function skillPart(tags: string[], signals: StudentSignals): ScorePart {
  const verifiedHits = tags.filter((t) => signals.verified.has(t));
  const selfHits = tags.filter((t) => signals.selfReported.has(t) && !signals.verified.has(t));
  const reasons: string[] = [];
  if (verifiedHits.length > 0) reasons.push(`Uses your verified ${verifiedHits.join(", ")} skills`);
  if (selfHits.length > 0) reasons.push(`Uses ${selfHits.join(", ")}`);
  return { points: Math.min(30, verifiedHits.length * 15 + selfHits.length * 8), reasons };
}

/** +10 when the deadline is within 30 days, so urgent items surface first. */
function urgencyPart(days: number | null): ScorePart {
  if (days === null || days > 30) return NO_POINTS;
  return { points: 10, reasons: [`Deadline in ${days} day${days === 1 ? "" : "s"}`] };
}

/** Scores one catalog item, or returns null when the student is not eligible or it has closed. */
function scoreItem(
  item: KnowledgeItem,
  signals: StudentSignals,
  today: string
): OpportunityMatch | null {
  const tags = item.tags.map((t) => t.toLowerCase());
  const type = eligibleType(item, tags, signals.stageTags);
  if (!type) return null;
  const days = daysUntil(item.deadline, today);
  if (days !== null && days < 0) return null;

  const parts = [
    interestPart(tags, signals.interests),
    skillPart(tags, signals),
    urgencyPart(days),
  ];
  const score = parts.reduce((sum, part) => sum + part.points, 30);
  const reasons = ["Open to your current stage", ...parts.flatMap((part) => part.reasons)];
  return { item, type, score: Math.min(100, score), reasons };
}

/**
 * Scores catalog opportunities for a student. Explainable by design:
 * every point comes with a human-readable reason.
 *  - stage eligibility is a hard filter
 *  - interest/subject overlap: +12 per tag (max 36)
 *  - verified skill overlap: +15 each, self-reported: +8 each (max 30)
 *  - deadline within 30 days: +10 (urgency); past deadlines are excluded
 */
export function matchOpportunities(
  profile: MatchProfile,
  catalog: KnowledgeItem[],
  today: string,
  limit = 5
): OpportunityMatch[] {
  const signals = studentSignals(profile);
  return catalog
    .map((item) => scoreItem(item, signals, today))
    .filter((m): m is OpportunityMatch => m !== null)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit);
}

/** Converts a match into a profile opportunity (catalog link and deadline only — never AI-generated). */
export function toOpportunity(match: OpportunityMatch): Opportunity {
  return {
    id: match.item.id,
    title: match.item.title,
    type: match.type,
    deadline: match.item.deadline,
    link: match.item.link,
    matchScore: match.score,
    matchReason: match.reasons.join(" · "),
    status: "suggested",
  };
}
