import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AIUnavailableError } from "@/lib/ai-helpers";
import { withApi } from "@/lib/api";
import { UserFacingError } from "@/lib/errors";
import { createRateLimiter } from "@/lib/rateLimit";

const TestSchema = z.object({
  prompt: z.string().min(1).max(100),
});

describe("withApi", () => {
  it("returns 400 on invalid JSON", async () => {
    const handler = withApi(TestSchema, async (data) => ({ ok: true, data }), {
      rateLimiter: createRateLimiter({ windowMs: 60_000, maxRequests: 10 }),
    });
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: "{bad-json",
    });
    const res = await handler(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 with field-level message on zod validation failure", async () => {
    const handler = withApi(TestSchema, async (data) => ({ ok: true, data }), {
      rateLimiter: createRateLimiter({ windowMs: 60_000, maxRequests: 10 }),
    });
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify({ prompt: "" }),
    });
    const res = await handler(req);
    expect(res.status).toBe(400);
    const json = (await res.json()) as { error: string };
    expect(json.error).toContain("prompt");
  });

  it("returns 413 on oversized body", async () => {
    const handler = withApi(TestSchema, async (data) => ({ ok: true, data }), {
      rateLimiter: createRateLimiter({ windowMs: 60_000, maxRequests: 10 }),
      maxBodyBytes: 64,
    });
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify({ prompt: "x".repeat(120) }),
    });
    const res = await handler(req);
    expect(res.status).toBe(413);
  });

  it("returns 429 with Retry-After when rate limited", async () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });
    const handler = withApi(TestSchema, async (data) => ({ ok: true, data }), {
      rateLimiter: limiter,
    });
    const makeReq = () =>
      new Request("http://localhost/api/test", {
        method: "POST",
        headers: { "x-forwarded-for": "9.9.9.9" },
        body: JSON.stringify({ prompt: "hello" }),
      });

    expect((await handler(makeReq())).status).toBe(200);
    const limited = await handler(makeReq());
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBeTruthy();
  });

  it("returns 500 with generic message and never leaks internal error text", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const handler = withApi(
      TestSchema,
      async () => {
        throw new Error("SECRET_DB_PASSWORD_LEAK");
      },
      {
        rateLimiter: createRateLimiter({ windowMs: 60_000, maxRequests: 10 }),
      }
    );
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify({ prompt: "hello" }),
    });
    const res = await handler(req);
    expect(res.status).toBe(500);
    const json = (await res.json()) as { error: string };
    expect(json.error).toBe("Something went wrong. Please try again.");
    expect(json.error).not.toContain("SECRET_DB_PASSWORD_LEAK");
    consoleSpy.mockRestore();
  });
});

describe("withApi error mapping", () => {
  const post = (body: unknown, headers: Record<string, string> = {}) =>
    new Request("http://localhost/api/test", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  const limiter = () => createRateLimiter({ windowMs: 60_000, maxRequests: 10 });

  it("rejects a declared oversize body before reading it", async () => {
    const handler = withApi(TestSchema, async () => ({ ok: true }), {
      rateLimiter: limiter(),
      maxBodyBytes: 64,
    });
    const res = await handler(post({ prompt: "hi" }, { "content-length": "100000" }));
    expect(res.status).toBe(413);
  });

  it("returns a user-facing error's own message and status", async () => {
    const handler = withApi(
      TestSchema,
      async () => {
        throw new UserFacingError("GitHub user not found", 404);
      },
      { rateLimiter: limiter() }
    );
    const res = await handler(post({ prompt: "hello" }));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ ok: false, error: "GitHub user not found" });
  });

  it("maps AIUnavailableError to a generic 503", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const handler = withApi(
      TestSchema,
      async () => {
        throw new AIUnavailableError("model-x quota exceeded");
      },
      { rateLimiter: limiter() }
    );
    const res = await handler(post({ prompt: "hello" }));
    expect(res.status).toBe(503);
    const json = (await res.json()) as { error: string };
    expect(json.error).toBe("AI service is temporarily unavailable. Please try again shortly.");
    consoleSpy.mockRestore();
  });
});
