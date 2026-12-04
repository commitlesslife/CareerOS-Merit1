import "server-only";
import { todayIso } from "@/lib/dates";
import { generateJSON } from "@/lib/gemini";
import { searchKnowledge } from "@/lib/knowledge";
import { ASSISTANT_SYSTEM, buildAssistantPrompt } from "./prompts";
import { AssistantAnswerSchema } from "./schemas";

/** How many catalog entries are offered to the model as facts it may quote. */
const CATALOG_MATCHES = 5;

/** The Career Agent's plain-text answer to one Telegram question, grounded in the catalog. */
export async function answerQuestion(question: string, now = new Date()): Promise<string> {
  const matches = searchKnowledge(question, [], CATALOG_MATCHES);
  const answer = await generateJSON(
    buildAssistantPrompt(question, matches, todayIso(now)),
    AssistantAnswerSchema,
    { systemInstruction: ASSISTANT_SYSTEM }
  );
  return answer.reply;
}
