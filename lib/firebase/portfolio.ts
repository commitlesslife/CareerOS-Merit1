import { z } from "zod";
import { ResumeProjectSchema } from "@/lib/features/identity/records";
import { splitSkills } from "@/lib/features/identity/evidence";
import type { StudentProfile } from "@/lib/types";

const Text = (max: number) => z.string().max(max);

/**
 * The public portfolio: deliberately a small, separate document so nothing
 * private (age, goals, chats, Telegram id) is ever exposed by sharing a link.
 */
export const PortfolioSchema = z.object({
  owner: Text(128).min(1),
  name: Text(80).min(1),
  headline: Text(220),
  location: Text(160),
  education: Text(200),
  goal: Text(500),
  verifiedSkills: z.array(Text(60)).max(20),
  learningSkills: z.array(Text(60)).max(20),
  projects: z.array(ResumeProjectSchema).max(4),
  updatedAt: Text(40),
});

export type Portfolio = z.infer<typeof PortfolioSchema>;

/** Builds the public portfolio from the profile; verified skills come from our records. */
export function toPortfolio(profile: StudentProfile, owner: string, now: string): Portfolio {
  const kit = profile.identityKit;
  return {
    owner,
    name: profile.name || "CareerOS student",
    headline: kit?.headline ?? "",
    location: [profile.city, profile.state].filter(Boolean).join(", "),
    education: kit?.education ?? [profile.branch, profile.college].filter(Boolean).join(", "),
    goal: profile.chosenPath.slice(0, 500),
    ...splitSkills(profile),
    projects: kit?.projects ?? [],
    updatedAt: now,
  };
}

/** Shareable link for a published portfolio. */
export function portfolioUrl(origin: string, owner: string): string {
  return `${origin}/portfolio?u=${encodeURIComponent(owner)}`;
}
