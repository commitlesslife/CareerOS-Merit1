import { z } from "zod";
import { asData } from "@/lib/ai-helpers";
import { withApi } from "@/lib/api";
import { generateJSON, generateText } from "@/lib/gemini";

const TestJsonSchema = z.object({
  message: z.string(),
  topics: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

const RequestSchema = z.object({
  prompt: z.string().trim().min(1).max(2000),
  mode: z.enum(["json", "text"]).optional().default("json"),
});

export const POST = withApi(RequestSchema, async (body) => {
  const safePrompt = asData("user_prompt", body.prompt);

  if (body.mode === "text") {
    const text = await generateText(safePrompt);
    return { ok: true, text };
  }

  const data = await generateJSON(safePrompt, TestJsonSchema, {
    systemInstruction:
      "Respond with a concise JSON object containing message, topics (1-3 strings), and confidence (0 to 1).",
  });
  return { ok: true, data };
});
