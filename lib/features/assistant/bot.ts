import "server-only";
import { logError } from "@/lib/log";
import { assistantChatRateLimiter } from "@/lib/rateLimit";
import { sendAssistantReply } from "@/lib/telegram";
import { routeMessage } from "./commands";
import type { TelegramUpdate } from "./schemas";
import { answerQuestion } from "./service";

export const SLOW_DOWN_REPLY =
  "You're asking faster than I can think! Give me a minute, then ask again.";
export const BUSY_REPLY =
  "I can't reach my AI brain right now. Please try again in a few minutes. Meanwhile, /hackathons and the other commands still work.";

/** Recently handled update ids: Telegram may deliver an update again if a reply is slow. */
const handledUpdates = new Set<number>();
const MAX_REMEMBERED_UPDATES = 500;

/** Records an update id, returning false if it was already handled. */
function firstDelivery(updateId: number): boolean {
  if (handledUpdates.has(updateId)) return false;
  if (handledUpdates.size >= MAX_REMEMBERED_UPDATES) handledUpdates.clear();
  handledUpdates.add(updateId);
  return true;
}

/** The Career Agent's answer, or a friendly note when the chat is too fast or the AI is down. */
async function answerOrExplain(chatId: number, question: string): Promise<string> {
  if (!assistantChatRateLimiter.check(String(chatId)).allowed) return SLOW_DOWN_REPLY;
  try {
    return await answerQuestion(question);
  } catch (err) {
    logError("assistant:answer", err);
    return BUSY_REPLY;
  }
}

/**
 * Handles one Telegram update for the Assistant bot. Only text messages in private chats are
 * answered. Never throws: Telegram retries failed deliveries, which would repeat replies.
 */
export async function handleAssistantUpdate(update: TelegramUpdate): Promise<void> {
  const message = update.message;
  if (!message?.text || message.chat.type !== "private") return;
  if (!firstDelivery(update.update_id)) return;

  const route = routeMessage(message.text);
  const reply =
    route.kind === "reply" ? route.text : await answerOrExplain(message.chat.id, route.question);
  try {
    await sendAssistantReply(message.chat.id, reply);
  } catch (err) {
    logError("assistant:send", err);
  }
}
