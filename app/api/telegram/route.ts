import { withApi } from "@/lib/api";
import {
  TelegramRequestSchema,
  type TelegramRequest,
  type TelegramResponse,
} from "@/lib/features/agent/telegram-schemas";
import { formatDeadlineReminder } from "@/lib/features/tracker/reminder";
import { telegramRateLimiter } from "@/lib/rateLimit";
import {
  findChatByLinkCode,
  getTelegramConfig,
  sendTelegramMessage,
  signChatId,
} from "@/lib/telegram";

const CONNECTED_MESSAGE =
  "✅ CareerOS is connected. Your agents will send weekly check-ins here — you approve every action in the app.";

/** Handles one Telegram action. Message text is always built on the server, never taken from the client. */
async function handleTelegram(body: TelegramRequest): Promise<TelegramResponse> {
  switch (body.action) {
    case "config":
      return { ok: true, kind: "config", ...getTelegramConfig() };
    case "link": {
      const chatId = await findChatByLinkCode(body.code);
      return { ok: true, kind: "link", chatId: chatId ? signChatId(chatId) : null };
    }
    case "test":
      return {
        ok: true,
        kind: "test",
        sent: await sendTelegramMessage(body.chatId, CONNECTED_MESSAGE),
      };
    case "remind": {
      const text = formatDeadlineReminder(body.items);
      return { ok: true, kind: "remind", sent: await sendTelegramMessage(body.chatId, text) };
    }
  }
}

/** POST /api/telegram — check config, link a chat, send a test alert or a deadline reminder. */
export const POST = withApi(TelegramRequestSchema, handleTelegram, {
  rateLimiter: telegramRateLimiter,
});
