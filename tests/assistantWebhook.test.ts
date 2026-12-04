import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const answerQuestion = vi.hoisted(() => vi.fn());
vi.mock("@/lib/features/assistant/service", () => ({ answerQuestion }));

import { POST } from "@/app/api/telegram/webhook/route";
import { BUSY_REPLY, SLOW_DOWN_REPLY } from "@/lib/features/assistant/bot";
import { HELP_TEXT } from "@/lib/features/assistant/commands";
import { getTelegramConfig, isTrustedWebhook } from "@/lib/telegram";

const SECRET = "webhook-secret_123";
let updateId = 1000;
let chatId = 500;

interface UpdateOptions {
  chatType?: string;
  id?: number;
  chat?: number;
}

/** A Telegram update carrying one text message, with a fresh update and chat id by default. */
function update(text: string, options: UpdateOptions = {}) {
  return {
    update_id: options.id ?? ++updateId,
    message: {
      message_id: 1,
      chat: { id: options.chat ?? ++chatId, type: options.chatType ?? "private" },
      text,
      from: { id: 1, is_bot: false, first_name: "Priya" },
    },
  };
}

function webhook(body: unknown, secret: string | null = SECRET): Request {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (secret !== null) headers["X-Telegram-Bot-Api-Secret-Token"] = secret;
  return new Request("http://localhost/api/telegram/webhook", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

describe("Telegram Assistant webhook", () => {
  const fetchMock = vi.fn<typeof fetch>();

  /** The URL, chat id and text of every call made to Telegram. */
  const sent = () =>
    fetchMock.mock.calls.map(([url, init]) => ({
      url: String(url),
      ...(JSON.parse(String(init?.body)) as { chat_id: number; text: string }),
    }));

  beforeEach(() => {
    vi.stubEnv("TELEGRAM_ASSISTANT_BOT_TOKEN", "assistant-token");
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", SECRET);
    answerQuestion.mockReset();
    fetchMock.mockReset();
    fetchMock.mockImplementation(
      async () => new Response(JSON.stringify({ ok: true, result: { message_id: 2 } }))
    );
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("refuses calls without the secret, with a wrong one, or when the bot is not set up", async () => {
    expect((await POST(webhook(update("hi"), null))).status).toBe(401);
    expect((await POST(webhook(update("hi"), "wrong"))).status).toBe(401);
    vi.stubEnv("TELEGRAM_ASSISTANT_BOT_TOKEN", "");
    expect((await POST(webhook(update("hi")))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(isTrustedWebhook(null)).toBe(false);
  });

  it("rejects a body that is not a Telegram update", async () => {
    expect((await POST(webhook({ hello: "world" }))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers commands from the catalog through the Assistant bot, without the AI", async () => {
    const res = await POST(webhook(update("/start")));
    expect(res.status).toBe(200);
    expect(sent()[0]?.url).toBe("https://api.telegram.org/botassistant-token/sendMessage");
    expect(sent()[0]?.text).toBe(HELP_TEXT);
    expect(answerQuestion).not.toHaveBeenCalled();
  });

  it("sends questions to the Career Agent and replies to the same chat", async () => {
    answerQuestion.mockResolvedValue("Start with Python and one small project.");
    await POST(webhook(update("What should I learn first?", { chat: 777 })));
    expect(answerQuestion).toHaveBeenCalledWith("What should I learn first?");
    expect(sent()[0]).toMatchObject({
      chat_id: 777,
      text: "Start with Python and one small project.",
    });
  });

  it("explains when the AI is unavailable, still answering Telegram with 200", async () => {
    answerQuestion.mockRejectedValue(new Error("quota"));
    const res = await POST(webhook(update("Is BCA good?")));
    expect(res.status).toBe(200);
    expect(sent()[0]?.text).toBe(BUSY_REPLY);
  });

  it("slows down a chat that asks too many questions in a minute", async () => {
    answerQuestion.mockResolvedValue("ok");
    for (let i = 0; i < 7; i++) await POST(webhook(update(`question ${i}`, { chat: 888 })));
    expect(answerQuestion).toHaveBeenCalledTimes(6);
    expect(sent().at(-1)?.text).toBe(SLOW_DOWN_REPLY);
  });

  it("replies once when Telegram delivers the same update twice", async () => {
    const repeated = update("/help", { id: 42 });
    await POST(webhook(repeated));
    await POST(webhook(repeated));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("stays quiet in groups and for updates without a text message", async () => {
    await POST(webhook(update("/hackathons", { chatType: "group" })));
    await POST(webhook({ update_id: ++updateId }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("still answers Telegram with 200 when sending the reply fails", async () => {
    fetchMock.mockImplementation(async () => new Response("", { status: 502 }));
    expect((await POST(webhook(update("/help")))).status).toBe(200);
  });

  it("reports the Assistant bot in the config only when its token and secret are set", () => {
    vi.stubEnv("TELEGRAM_ASSISTANT_BOT_USERNAME", "@CareerOSAssistantBot");
    expect(getTelegramConfig().assistantUsername).toBe("CareerOSAssistantBot");
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", "");
    expect(getTelegramConfig().assistantUsername).toBeNull();
  });
});
