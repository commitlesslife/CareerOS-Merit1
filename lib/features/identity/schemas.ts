import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";
import { IdentityKitSchema } from "./records";

/** AI output: only the writing. Skills and education are filled in from our records. */
export const IdentityDraftSchema = IdentityKitSchema.pick({
  headline: true,
  about: true,
  elevatorPitch: true,
  summary: true,
  projects: true,
});

/** Request body for POST /api/identity. */
export const IdentityRequestSchema = z.object({
  student: ProfileBriefSchema,
  targetRole: z.string().trim().min(2, "Name the role you're aiming for").max(120),
  verifiedSkills: z.array(z.string().max(60)).max(20),
  learningSkills: z.array(z.string().max(60)).max(20),
  evidence: z.array(z.string().max(300)).max(8),
  education: z.string().max(200),
});

export type IdentityDraft = z.infer<typeof IdentityDraftSchema>;
export type IdentityRequest = z.infer<typeof IdentityRequestSchema>;
export type IdentityResponse = { ok: true; kit: z.infer<typeof IdentityKitSchema> };
