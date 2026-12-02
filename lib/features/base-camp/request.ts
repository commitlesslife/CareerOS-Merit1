import { toProfileBrief } from "@/lib/features/profile-brief";
import { deadlineLabel } from "@/lib/features/tracker/pipeline";
import { CHAPTERS } from "@/lib/journey";
import type { StudentProfile } from "@/lib/types";
import type { TodayPlanRequest } from "./schemas";
import type { BaseCampSummary } from "./summary";

/** Builds the today-plan request from what Base Camp already knows. */
export function todayPlanRequest(
  profile: StudentProfile,
  summary: BaseCampSummary,
  minutes: number
): TodayPlanRequest {
  const chapter = CHAPTERS[summary.nextChapter];
  const { milestone } = summary;
  return {
    student: toProfileBrief(profile),
    minutes,
    nextChapter: chapter ? `${chapter.label}: ${chapter.question}` : "",
    milestone: milestone ? `${milestone.title} (due ${milestone.dueDate})` : "",
    deadlines: summary.deadlines.map(
      ({ app, days }) =>
        `${[app.title, app.organisation].filter(Boolean).join(" at ")}: ${deadlineLabel(days)}`
    ),
    skillsToBuild: profile.skills
      .filter((s) => !s.verified)
      .map((s) => s.name)
      .slice(0, 8),
  };
}
