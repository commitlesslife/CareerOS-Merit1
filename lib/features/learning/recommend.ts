import { STAGE_TAGS } from "@/lib/features/agent/matching";
import type { KnowledgeItem } from "@/lib/knowledge";
import type { StudentProfile } from "@/lib/types";

/** What a learning resource offers; one resource can be several. */
export const LEARNING_KINDS = ["course", "certification", "practice"] as const;
export type LearningKind = (typeof LEARNING_KINDS)[number];

export interface LearningPick {
  item: KnowledgeItem;
  kinds: LearningKind[];
  score: number;
  /** Plain-language reasons, shown so the student can see why it was picked. */
  reasons: string[];
}

type LearningProfile = Pick<
  StudentProfile,
  "educationLevel" | "interests" | "favouriteSubjects" | "skills" | "chosenPath" | "gapReports"
>;

function tokens(values: readonly string[]): Set<string> {
  return new Set(
    values.flatMap((v) => v.toLowerCase().split(/[^a-z0-9+#]+/)).filter((t) => t.length >= 2)
  );
}

/** Skills the student still has to build: the latest job check's gaps, then unverified skills. */
function skillsToBuild(profile: LearningProfile): string[] {
  const gaps = profile.gapReports[0]?.missingSkills ?? [];
  const unverified = profile.skills.filter((s) => !s.verified).map((s) => s.name);
  return [...gaps, ...unverified];
}

/** Scores one resource for the student, or null if it does not suit their stage. */
function scoreResource(
  item: KnowledgeItem,
  stageTags: readonly string[],
  goals: Set<string>,
  gaps: Set<string>
): LearningPick | null {
  if (item.category !== "learning" || !item.tags.some((t) => stageTags.includes(t))) return null;
  const kinds = LEARNING_KINDS.filter((k) => item.tags.includes(k));
  const gapHits = item.tags.filter((t) => gaps.has(t));
  const goalHits = item.tags.filter((t) => goals.has(t) && !gaps.has(t));
  const reasons: string[] = [];
  if (gapHits.length > 0) reasons.push(`Builds ${gapHits.slice(0, 3).join(", ")}, a skill to grow`);
  if (goalHits.length > 0) reasons.push(`Fits your interest in ${goalHits.slice(0, 3).join(", ")}`);
  const score = gapHits.length * 15 + goalHits.length * 10 + (item.tags.includes("free") ? 2 : 0);
  return { item, kinds, score, reasons };
}

/**
 * Picks courses, certifications and practice sites from the curated catalog for the
 * student's stage, ranked by the skills they need and then their interests. Deterministic
 * and explainable, so it works offline and every pick says why.
 */
export function recommendLearning(
  profile: LearningProfile,
  catalog: readonly KnowledgeItem[],
  limit = 4
): LearningPick[] {
  const stageTags = STAGE_TAGS[profile.educationLevel];
  const goals = tokens([...profile.interests, ...profile.favouriteSubjects, profile.chosenPath]);
  const gaps = tokens(skillsToBuild(profile));
  return catalog
    .map((item) => scoreResource(item, stageTags, goals, gaps))
    .filter((pick): pick is LearningPick => pick !== null && pick.score > 2)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit);
}
