import type { StudentProfile } from "@/lib/types";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { recommendRoles } from "@/lib/features/test-drive/roles";

/**
 * Suggests career paths worth comparing: best Test Drive results first, then
 * the chosen path, then interest-based recommendations. De-duplicated.
 */
export function suggestPaths(profile: StudentProfile, limit = 6): string[] {
  const fromDrives = [...profile.testDriveResults]
    .sort((a, b) => b.instinctScore - a.instinctScore)
    .map((r) => r.role);
  const fromChosen = profile.chosenPath ? [profile.chosenPath] : [];
  const fromInterests = recommendRoles(toProfileBrief(profile), limit).map((r) => r.role.title);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const path of [...fromDrives, ...fromChosen, ...fromInterests]) {
    const key = path.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(path.trim());
    if (result.length >= limit) break;
  }
  return result;
}
