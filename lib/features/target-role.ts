import type { StudentProfile } from "@/lib/types";

/** Best guess at the role the student is working towards: the latest gap report, then the chosen path. */
export function suggestTargetRole(
  profile: Pick<StudentProfile, "gapReports" | "chosenPath">
): string {
  return profile.gapReports[0]?.targetRole ?? profile.chosenPath ?? "";
}
