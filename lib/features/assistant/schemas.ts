import { z } from "zod";

/**
 * The part of a Telegram Update the Assistant bot reads. Telegram sends many more fields;
 * zod drops them, so nothing unexpected reaches the handler.
 */
export const TelegramUpdateSchema = z.object({
  update_id: z.number().int(),
  message: z
    .object({
      message_id: z.number().int(),
      chat: z.object({ id: z.number().int(), type: z.string().max(32) }),
      text: z.string().max(4096).optional(),
    })
    .optional(),
});

export type TelegramUpdate = z.infer<typeof TelegramUpdateSchema>;

/** The Career Agent's answer to one Telegram question. */
export const AssistantAnswerSchema = z.object({
  reply: z.string().trim().min(1).max(2000),
});

export type AssistantAnswer = z.infer<typeof AssistantAnswerSchema>;
