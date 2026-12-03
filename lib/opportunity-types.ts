import { z } from "zod";

/**
 * Every kind of opportunity CareerOS knows. It lives on its own because both the profile
 * schema and the application tracker build on it, and the tracker is part of the profile.
 * A catalog item's type is the first of its tags that names one, so order matters.
 */
export const OpportunityTypeSchema = z.enum([
  "hackathon",
  "competition",
  "internship",
  "scholarship",
  "exam",
  "fellowship",
  "open-source",
  "event",
]);
