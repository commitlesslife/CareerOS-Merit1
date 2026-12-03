import { z } from "zod";
import { isSafeHttpsUrl } from "@/lib/url";

/** Everything an opportunity can be, plus jobs; a tracked opportunity keeps its type. */
export const ApplicationKindSchema = z.enum([
  "internship",
  "job",
  "hackathon",
  "competition",
  "scholarship",
  "fellowship",
  "exam",
  "open-source",
  "event",
]);

/** Pipeline stages, in the order an application moves through them. */
export const ApplicationStatusSchema = z.enum([
  "saved",
  "applied",
  "interview",
  "offer",
  "rejected",
]);

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD format");

/** One opportunity the student is tracking, as saved on the profile. */
export const ApplicationSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().trim().min(1, "Give the application a title").max(120),
  organisation: z.string().trim().max(120),
  kind: ApplicationKindSchema,
  status: ApplicationStatusSchema,
  /** Empty when there is no deadline. */
  deadline: z.union([IsoDate, z.literal("")]),
  /** Empty, or a public https link (validated so a stored link is always safe to open). */
  url: z.union([
    z.literal(""),
    z.string().max(500).refine(isSafeHttpsUrl, "Use a public https link"),
  ]),
  notes: z.string().max(500),
  updatedAt: z.string().max(40),
});

export type ApplicationKind = z.infer<typeof ApplicationKindSchema>;
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;
export type Application = z.infer<typeof ApplicationSchema>;
