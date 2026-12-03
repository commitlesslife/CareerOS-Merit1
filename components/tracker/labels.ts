import type { ApplicationKind, ApplicationStatus } from "@/lib/features/tracker/records";

/** Display names for each pipeline stage. */
export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: "Saved",
  applied: "Applied",
  interview: "Interviewing",
  offer: "Offer",
  rejected: "Not this time",
};

/** Display names for each kind of opportunity. */
export const KIND_LABELS: Record<ApplicationKind, string> = {
  internship: "Internship",
  job: "Job",
  hackathon: "Hackathon",
  scholarship: "Scholarship",
  fellowship: "Fellowship",
  exam: "Exam",
  competition: "Competition",
  "open-source": "Open source",
  event: "Workshop or event",
};
