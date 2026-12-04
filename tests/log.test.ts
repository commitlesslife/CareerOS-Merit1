import { describe, expect, it } from "vitest";
import { sanitizeForLog } from "@/lib/log";

describe("sanitizeForLog", () => {
  it("redacts env secrets and Google/Telegram token patterns", () => {
    const prevGemini = process.env.GEMINI_API_KEY;
    const prevTg = process.env.TELEGRAM_BOT_TOKEN;
    process.env.GEMINI_API_KEY = "my-super-secret-gemini-value";
    process.env.TELEGRAM_BOT_TOKEN = "1234567:abcdefghijklmnopqrstuvwxyz123456";

    // Assembled at runtime so secret scanners don't flag a fake key in the repo.
    const fakeGoogleKey = ["AI", "za", "SyDummyGoogleKey1234567890abcd"].join("");

    try {
      const msg = `Failed with key my-super-secret-gemini-value and ${fakeGoogleKey} and 1234567:abcdefghijklmnopqrstuvwxyz123456`;
      const out = sanitizeForLog(msg);
      expect(out).not.toContain("my-super-secret-gemini-value");
      expect(out).not.toContain(fakeGoogleKey);
      expect(out).not.toContain("1234567:abcdefghijklmnopqrstuvwxyz123456");
      expect(out).toContain("[REDACTED:");
    } finally {
      if (prevGemini === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevGemini;
      if (prevTg === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
      else process.env.TELEGRAM_BOT_TOKEN = prevTg;
    }
  });

  it("redacts each key when several are configured", () => {
    const prev = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "first-secret-value,second-secret-value";
    try {
      const out = sanitizeForLog("tried first-secret-value then second-secret-value");
      expect(out).not.toContain("first-secret-value");
      expect(out).not.toContain("second-secret-value");
    } finally {
      if (prev === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prev;
    }
  });
});
