import { withApi } from "@/lib/api";
import { telegramRateLimiter } from "@/lib/rateLimit";
import {
  TelegramRequestSchema,
  type TelegramResponse,
} from "@/lib/features/agent/telegram-schemas";
import { findChatByLinkCode, getTelegramConfig, sendTelegramMessage } from "@/lib/telegram";

/** POST /api/telegram — check config, link a chat via /start code, or send a test alert. */
export const POST = withApi(
  TelegramRequestSchema,
  async (body): Promise<TelegramResponse> => {
    if (body.action === "config") {
      return { ok: true, kind: "config", ...getTelegramConfig() };
    }
    if (body.action === "link") {
      return { ok: true, kind: "link", chatId: await findChatByLinkCode(body.code) };
    }
    const sent = await sendTelegramMessage(
      body.chatId,
      "✅ CareerOS is connected. Your agents will send weekly check-ins here — you approve every action in the app."
    );
    return { ok: true, kind: "test", sent };
  },
  { rateLimiter: telegramRateLimiter }
);
