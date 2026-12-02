import type { SkillNode } from "@/lib/types";
import type { RepoAudit } from "./schemas";

const MAX_SKILLS = 50;

/**
 * Merges audited skills into the student's skill graph. Skills are marked
 * verified only when the viva was passed; levels never decrease and existing
 * verifications are never revoked by a later failed viva.
 */
export function mergeAuditedSkills(
  existing: SkillNode[],
  audited: RepoAudit["skills"],
  passed: boolean,
  repoLabel: string
): SkillNode[] {
  const result = existing.map((s) => ({ ...s }));
  for (const skill of audited) {
    const idx = result.findIndex((s) => s.name.toLowerCase() === skill.name.toLowerCase());
    const evidence = passed
      ? `Verified via code audit + viva on ${repoLabel}: ${skill.evidence}`.slice(0, 4000)
      : `Seen in ${repoLabel} (viva not passed yet): ${skill.evidence}`.slice(0, 4000);
    if (idx >= 0) {
      const current = result[idx];
      result[idx] = {
        ...current,
        level: Math.max(current.level, skill.level),
        verified: current.verified || passed,
        evidence: current.verified && !passed ? current.evidence : evidence,
      };
    } else {
      result.push({ name: skill.name, level: skill.level, verified: passed, evidence });
    }
  }
  return result.slice(0, MAX_SKILLS);
}
