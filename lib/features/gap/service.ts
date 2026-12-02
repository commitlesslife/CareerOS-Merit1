import "server-only";
import { generateJSON } from "@/lib/gemini";
import { buildGapPrompt, GAP_SYSTEM } from "./prompts";
import { GapAnalysisSchema, type GapRequest, type GapResponse } from "./schemas";

/** Compiles a hireability gap report and 4-week sprint for a job description. */
export async function compileGap(req: GapRequest): Promise<GapResponse> {
  const analysis = await generateJSON(
    buildGapPrompt(req.student, req.skills, req.jobDescription),
    GapAnalysisSchema,
    { systemInstruction: GAP_SYSTEM }
  );

  // "Verified" is decided by our own records, never by the model.
  const verified = new Set(req.skills.filter((s) => s.verified).map((s) => s.name.toLowerCase()));
  return {
    ok: true,
    analysis: {
      ...analysis,
      sprintWeeks: [...analysis.sprintWeeks].sort((a, b) => a.week - b.week),
      matchedSkills: analysis.matchedSkills.map((m) => ({
        ...m,
        verified: verified.has(m.skill.toLowerCase()),
      })),
    },
  };
}
