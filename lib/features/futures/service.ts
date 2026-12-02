import "server-only";
import { generateJSON } from "@/lib/gemini";
import { searchKnowledge } from "@/lib/knowledge";
import { buildFuturesPrompt, FUTURES_SYSTEM } from "./prompts";
import { FuturesComparisonSchema, type FuturesRequest, type FuturesResponse } from "./schemas";

const REFERENCES_PER_PATH = 3;

/** Projects 2–3 career paths into side-by-side futures, grounded in the knowledge base. */
export async function compareFutures(req: FuturesRequest): Promise<FuturesResponse> {
  const seen = new Set<string>();
  const references = req.paths
    .flatMap((path) =>
      searchKnowledge(`${path} ${req.student.educationLevel}`, [], REFERENCES_PER_PATH)
    )
    .filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));

  const comparison = await generateJSON(
    buildFuturesPrompt(req.student, req.paths, references),
    FuturesComparisonSchema,
    { systemInstruction: FUTURES_SYSTEM }
  );
  return { ok: true, comparison };
}
