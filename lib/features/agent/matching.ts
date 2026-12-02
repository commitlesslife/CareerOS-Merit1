import type { KnowledgeItem } from "@/lib/knowledge";
import type { EducationLevel, Opportunity, OpportunityType, StudentProfile } from "@/lib/types";

const OPPORTUNITY_TYPES: OpportunityType[] = [
  "hackathon",
  "internship",
  "scholarship",
  "exam",
  "fellowship",
];

const DAY_MS = 86_400_000;

/** Stage tags that make a student eligible; college students also see "graduate" entries. */
const STAGE_TAGS: Record<EducationLevel, string[]> = {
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

/**
 * Scores catalog opportunities for a student. Explainable by design:
 * every point comes with a human-readable reason.
 *  - stage eligibility is a hard filter
 *  - interest/subject overlap: +12 per tag (max 36)
 *  - verified skill overlap: +15 each, self-reported: +8 each (max 30)
 *  - deadline within 30 days: +10 (urgency); past deadlines are excluded
 */
export function matchOpportunities(
  profile: Pick<
    StudentProfile,
    "educationLevel" | "interests" | "favouriteSubjects" | "strengths" | "skills" | "chosenPath"
  >,
  catalog: KnowledgeItem[],
  today: string,
  limit = 5
): OpportunityMatch[] {
  const stageTags = STAGE_TAGS[profile.educationLevel];
  const interestTokens = tokens([
    ...profile.interests,
    ...profile.favouriteSubjects,
    profile.chosenPath,
  ]);
  const verified = tokens(profile.skills.filter((s) => s.verified).map((s) => s.name));
  const selfReported = tokens(profile.skills.filter((s) => !s.verified).map((s) => s.name));

  const matches: OpportunityMatch[] = [];
  for (const item of catalog) {
    if (item.category !== "opportunity") continue;
    const tags = item.tags.map((t) => t.toLowerCase());
    const type = OPPORTUNITY_TYPES.find((t) => tags.includes(t));
    if (!type) continue;
    if (!tags.some((t) => stageTags.includes(t))) continue;

    const days = daysUntil(item.deadline, today);
    if (days !== null && days < 0) continue;

    const reasons: string[] = ["Open to your current stage"];
    let score = 30;

    const interestHits = tags.filter((t) => interestTokens.has(t)).slice(0, 3);
    if (interestHits.length > 0) {
      score += interestHits.length * 12;
      reasons.push(`Matches your interest in ${interestHits.join(", ")}`);
    }

    const verifiedHits = tags.filter((t) => verified.has(t));
    const selfHits = tags.filter((t) => selfReported.has(t) && !verified.has(t));
    const skillScore = Math.min(30, verifiedHits.length * 15 + selfHits.length * 8);
    if (verifiedHits.length > 0)
      reasons.push(`Uses your verified ${verifiedHits.join(", ")} skills`);
    if (selfHits.length > 0) reasons.push(`Uses ${selfHits.join(", ")}`);
    score += skillScore;

    if (days !== null && days <= 30) {
      score += 10;
      reasons.push(`Deadline in ${days} day${days === 1 ? "" : "s"}`);
    }

    matches.push({ item, type, score: Math.min(100, score), reasons });
  }

  return matches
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
