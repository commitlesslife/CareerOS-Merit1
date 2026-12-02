import { z } from "zod";

const Text = (max: number) => z.string().trim().min(1).max(max);

/** A portfolio project written up for a resume. */
export const ResumeProjectSchema = z.object({
  title: Text(100),
  bullets: z.array(Text(220)).min(1).max(4),
});

/** The student's professional identity: resume content plus LinkedIn copy. */
export const IdentityKitSchema = z.object({
  headline: Text(220),
  about: Text(2000),
  elevatorPitch: Text(600),
  summary: Text(600),
  /** Skills proven via Proof of Work. Always taken from our records, never from the model. */
  verifiedSkills: z.array(Text(60)).max(20),
  learningSkills: z.array(Text(60)).max(20),
  projects: z.array(ResumeProjectSchema).max(4),
  education: Text(200),
  generatedAt: z.string().max(40),
});

export type ResumeProject = z.infer<typeof ResumeProjectSchema>;
export type IdentityKit = z.infer<typeof IdentityKitSchema>;
