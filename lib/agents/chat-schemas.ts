import { z } from "zod";
import { StudentProfileSchema } from "@/lib/schemas";
import type { OrchestratorResult } from "./types";

/** How many earlier messages travel with a question, so follow-ups keep their context. */
export const MAX_CHAT_HISTORY = 6;
/** Longest earlier message kept, in characters; long agent replies are trimmed. */
export const MAX_CHAT_TURN_CHARS = 1000;

export const ChatTurnSchema = z.object({
  role: z.enum(["student", "agent"]),
  text: z.string().trim().min(1).max(MAX_CHAT_TURN_CHARS),
});

export const AgentChatRequestSchema = z.object({
  prompt: z.string().trim().min(1).max(2000),
  profile: StudentProfileSchema,
  history: z.array(ChatTurnSchema).max(MAX_CHAT_HISTORY).default([]),
});

export type ChatTurn = z.infer<typeof ChatTurnSchema>;
export type AgentChatRequest = z.input<typeof AgentChatRequestSchema>;
export type AgentChatResponse = { ok: true } & OrchestratorResult;
