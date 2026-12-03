import { describe, expect, it } from "vitest";
import {
  createLinkCode,
  TELEGRAM_LINK_CODE_PATTERN,
  TelegramRequestSchema,
} from "@/lib/features/agent/telegram-schemas";

describe("TelegramRequestSchema", () => {
  it("accepts config, link and test requests", () => {
    expect(TelegramRequestSchema.safeParse({ action: "config" }).success).toBe(true);
    expect(TelegramRequestSchema.safeParse({ action: "link", code: "abc123XYZ" }).success).toBe(
      true
    );
    // The app sends back the signed handle it got when the chat linked.
    const handle = `-100123.${"A".repeat(43)}`;
    expect(TelegramRequestSchema.safeParse({ action: "test", chatId: handle }).success).toBe(true);
    expect(TelegramRequestSchema.safeParse({ action: "test", chatId: "-100123" }).success).toBe(
      false
    );
  });

  it.each(["short", "has space1", "bad-code-1", "x".repeat(33)])("rejects link code %j", (code) => {
    expect(TelegramRequestSchema.safeParse({ action: "link", code }).success).toBe(false);
  });

  it.each(["abc", "12.5", "", "1".repeat(21)])("rejects chat id %j", (chatId) => {
    expect(TelegramRequestSchema.safeParse({ action: "test", chatId }).success).toBe(false);
  });

  it("rejects an unknown action", () => {
    expect(TelegramRequestSchema.safeParse({ action: "delete" }).success).toBe(false);
  });
});

describe("createLinkCode", () => {
  it("produces codes that satisfy the link-code pattern", () => {
    for (let i = 0; i < 20; i++) {
      expect(createLinkCode()).toMatch(TELEGRAM_LINK_CODE_PATTERN);
    }
  });

  it("produces a different code each time", () => {
    expect(createLinkCode()).not.toBe(createLinkCode());
  });
});
