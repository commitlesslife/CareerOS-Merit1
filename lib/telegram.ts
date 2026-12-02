import "server-only";
import {
  TELEGRAM_CHAT_ID_PATTERN,
  TELEGRAM_LINK_CODE_PATTERN,
} from "./features/agent/telegram-schemas";

const TELEGRAM_API = "https://api.telegram.org";
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_MESSAGE_CHARS = 3_500;

export interface TelegramConfig {
  enabled: boolean;
  botUsername: string | null;
}

/** Whether Telegram alerts are configured on the server (token never leaves the server). */
export function getTelegramConfig(): TelegramConfig {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const username = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");
  return {
    enabled: Boolean(token && username),
    botUsername: token && username ? username : null,
  };
}

async function callTelegram<T>(method: string, body: Record<string, unknown>): Promise<T | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return null;
  const res = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Telegram ${method} failed with status ${res.status}`);
  const json = (await res.json()) as { ok: boolean; result?: T };
  return json.ok && json.result !== undefined ? json.result : null;
}

/** Sends a plain-text message. Returns false when Telegram is not configured. */
export async function sendTelegramMessage(chatId: string, text: string): Promise<boolean> {
  if (!TELEGRAM_CHAT_ID_PATTERN.test(chatId)) return false;
  const result = await callTelegram<{ message_id: number }>("sendMessage", {
    chat_id: chatId,
    text: text.slice(0, MAX_MESSAGE_CHARS),
    disable_web_page_preview: true,
  });
  return result !== null;
}

interface TelegramUpdate {
  message?: { text?: string; chat?: { id?: number } };
}

/**
 * Finds the chat that sent `/start <code>` to the bot (via getUpdates —
 * no webhook or database needed) and returns its chat id.
 */
export async function findChatByLinkCode(code: string): Promise<string | null> {
  if (!TELEGRAM_LINK_CODE_PATTERN.test(code)) return null;
  const updates = await callTelegram<TelegramUpdate[]>("getUpdates", {
    limit: 100,
    allowed_updates: ["message"],
  });
  if (!updates) return null;
  const match = [...updates]
    .reverse()
    .find(
      (u) => u.message?.text?.trim() === `/start ${code}` && typeof u.message.chat?.id === "number"
    );
  return match?.message?.chat?.id !== undefined ? String(match.message.chat.id) : null;
}
