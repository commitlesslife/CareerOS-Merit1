import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import {
  TELEGRAM_CHAT_HANDLE_PATTERN,
  TELEGRAM_CHAT_ID_PATTERN,
  TELEGRAM_LINK_CODE_PATTERN,
} from "./features/agent/telegram-schemas";

const TELEGRAM_API = "https://api.telegram.org";
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_MESSAGE_CHARS = 3_500;

export interface TelegramConfig {
  enabled: boolean;
  botUsername: string | null;
  /** The two-way CareerOS Assistant bot, when it is set up. */
  assistantUsername: string | null;
}

const env = (name: string) => process.env[name]?.trim() || null;
const username = (name: string) => env(name)?.replace(/^@/, "") ?? null;
const botToken = () => env("TELEGRAM_BOT_TOKEN");
const assistantToken = () => env("TELEGRAM_ASSISTANT_BOT_TOKEN");

/** Whether the alerts bot and the Assistant bot are configured (tokens never leave the server). */
export function getTelegramConfig(): TelegramConfig {
  const botUsername = botToken() ? username("TELEGRAM_BOT_USERNAME") : null;
  const assistantReady = assistantToken() && env("TELEGRAM_WEBHOOK_SECRET");
  return {
    enabled: botUsername !== null,
    botUsername,
    assistantUsername: assistantReady ? username("TELEGRAM_ASSISTANT_BOT_USERNAME") : null,
  };
}

function chatSignature(chatId: string, token: string): string {
  return createHmac("sha256", token).update(`careeros-chat:${chatId}`).digest("base64url");
}

/** Signs a chat id when it links, so later requests can prove the chat was linked here. */
export function signChatId(chatId: string): string | null {
  const token = botToken();
  if (!token || !TELEGRAM_CHAT_ID_PATTERN.test(chatId)) return null;
  return `${chatId}.${chatSignature(chatId, token)}`;
}

/** The chat id inside a handle this server signed, or null for anything else. */
export function verifyChatHandle(handle: string): string | null {
  const token = botToken();
  if (!token || !TELEGRAM_CHAT_HANDLE_PATTERN.test(handle)) return null;
  const [chatId = "", signature = ""] = handle.split(".");
  const expected = Buffer.from(chatSignature(chatId, token));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected) ? chatId : null;
}

async function callTelegram<T>(
  method: string,
  body: Record<string, unknown>,
  token = botToken()
): Promise<T | null> {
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

/**
 * Sends a plain-text message to a linked chat. Returns false when Telegram is not
 * configured or the handle was not signed by this server.
 */
export async function sendTelegramMessage(chatHandle: string, text: string): Promise<boolean> {
  const chatId = verifyChatHandle(chatHandle);
  if (!chatId) return false;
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

/** The header Telegram sends with every webhook call, carrying the secret set in setWebhook. */
export const TELEGRAM_SECRET_HEADER = "x-telegram-bot-api-secret-token";

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Whether a webhook call really comes from Telegram for the Assistant bot: the secret must
 * match TELEGRAM_WEBHOOK_SECRET (compared in constant time) and the bot must be configured.
 */
export function isTrustedWebhook(secretHeader: string | null): boolean {
  const secret = env("TELEGRAM_WEBHOOK_SECRET");
  if (!secret || !secretHeader || !assistantToken()) return false;
  return timingSafeEqual(digest(secretHeader), digest(secret));
}

/** Replies from the Assistant bot to a private chat that has just written to it. */
export async function sendAssistantReply(chatId: number, text: string): Promise<boolean> {
  const result = await callTelegram<{ message_id: number }>(
    "sendMessage",
    { chat_id: chatId, text: text.slice(0, MAX_MESSAGE_CHARS), disable_web_page_preview: true },
    assistantToken()
  );
  return result !== null;
}
