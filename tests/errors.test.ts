import { describe, expect, it } from "vitest";
import { z } from "zod";
import { withApi } from "@/lib/api";
import { isUserFacingError, UserFacingError } from "@/lib/errors";
import { createRateLimiter } from "@/lib/rateLimit";

describe("isUserFacingError", () => {
  it("is true for a UserFacingError", () => {
    expect(isUserFacingError(new UserFacingError("nope", 404))).toBe(true);
  });

  it("is false for plain errors, primitives and look-alike objects", () => {
    expect(isUserFacingError(new Error("boom"))).toBe(false);
    expect(isUserFacingError({ message: "x", status: 404 })).toBe(false);
    expect(isUserFacingError(null)).toBe(false);
    expect(isUserFacingError("text")).toBe(false);
  });

  it("recognises the brand even when the class is a different copy", () => {
    const foreign = { [Symbol.for("careeros.UserFacingError")]: true };
    expect(isUserFacingError(foreign)).toBe(true);
  });
});

describe("UserFacingError", () => {
  it("defaults to status 400 and keeps its message", () => {
    const err = new UserFacingError("bad input");
    expect(err.status).toBe(400);
    expect(err.message).toBe("bad input");
    expect(err.name).toBe("UserFacingError");
  });
});

describe("withApi error mapping", () => {
  function routeThrowing(error: unknown) {
    return withApi(
      z.object({}),
      async () => {
        throw error;
      },
      { rateLimiter: createRateLimiter({ windowMs: 60_000, maxRequests: 10 }) }
    );
  }

  const request = () => new Request("http://localhost/api/x", { method: "POST", body: "{}" });

  it("returns the UserFacingError status and message instead of a generic 500", async () => {
    const res = await routeThrowing(
      new UserFacingError("GitHub user or repository not found.", 404)
    )(request());

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      ok: false,
      error: "GitHub user or repository not found.",
    });
  });

  it("hides the message of unexpected errors behind a generic 500", async () => {
    const res = await routeThrowing(new Error("secret internals"))(request());
    const body = (await res.json()) as { error: string };

    expect(res.status).toBe(500);
    expect(body.error).not.toContain("secret");
  });
});
