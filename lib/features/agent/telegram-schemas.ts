import { z } from "zod";

/** Telegram chat ids are (possibly negative) integers. */
export const TELEGRAM_CHAT_ID_PATTERN = /^-?\d{1,20}$/;
/**
 * What the app stores and sends back: "<chat id>.<server signature>". The server only
 * messages chats it signed when they linked, so a request cannot target someone else's chat.
 */
export const TELEGRAM_CHAT_HANDLE_PATTERN = /^-?\d{1,20}\.[A-Za-z0-9_-]{43}$/;
/** Link codes the app generates for `/start <code>` deep links. */
export const TELEGRAM_LINK_CODE_PATTERN = /^[A-Za-z0-9]{6,32}$/;

/** Request body for POST /api/telegram. */
export const TelegramRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("config") }),
  z.object({ action: z.literal("link"), code: z.string().regex(TELEGRAM_LINK_CODE_PATTERN) }),
  z.object({ action: z.literal("test"), chatId: z.string().regex(TELEGRAM_CHAT_HANDLE_PATTERN) }),
  z.object({
    action: z.literal("remind"),
    chatId: z.string().regex(TELEGRAM_CHAT_HANDLE_PATTERN),
    items: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(120),
          days: z.number().int().min(0).max(60),
        })
      )
      .max(10),
  }),
]);

export type TelegramRequest = z.infer<typeof TelegramRequestSchema>;

export type TelegramResponse =
  | {
      ok: true;
      kind: "config";
      enabled: boolean;
      botUsername: string | null;
      assistantUsername: string | null;
    }
  | { ok: true; kind: "link"; chatId: string | null }
  | { ok: true; kind: "test"; sent: boolean }
  | { ok: true; kind: "remind"; sent: boolean };

/** Generates a random link code for the `/start <code>` deep link. */
export function createLinkCode(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
