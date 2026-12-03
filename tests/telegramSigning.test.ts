import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/telegram/route";
import { sendTelegramMessage, signChatId, verifyChatHandle } from "@/lib/telegram";

let requestCounter = 0;
function post(body: unknown): Request {
  requestCounter += 1;
  return new Request("http://localhost/api/telegram", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.7.0.${requestCounter}` },
    body: JSON.stringify(body),
  });
}

describe("Telegram chat handles", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "test-bot-token");
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }))
    );
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("verifies a handle it signed and returns the chat id", () => {
    const handle = signChatId("-100123") ?? "";
    expect(handle).toMatch(/^-100123\./);
    expect(verifyChatHandle(handle)).toBe("-100123");
  });

  it("rejects raw ids, edited ids and handles signed with another token", () => {
    const handle = signChatId("555") ?? "";
    expect(verifyChatHandle("555")).toBeNull();
    expect(verifyChatHandle(handle.replace(/^555/, "556"))).toBeNull();
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "another-token");
    expect(verifyChatHandle(handle)).toBeNull();
  });

  it("only sends to a signed chat", async () => {
    expect(await sendTelegramMessage("555", "hi")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    expect(await sendTelegramMessage(signChatId("555") ?? "", "hi")).toBe(true);
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).chat_id).toBe("555");
  });

  it("refuses a test alert for a chat id the server never signed", async () => {
    const res = await POST(post({ action: "test", chatId: "123456789" }));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
