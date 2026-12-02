import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/rateLimit";

describe("createRateLimiter", () => {
  it("allows up to maxRequests and blocks subsequent calls until window resets", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 3,
      now: () => now,
    });

    expect(limiter.check("1.2.3.4").allowed).toBe(true);
    expect(limiter.check("1.2.3.4").allowed).toBe(true);
    expect(limiter.check("1.2.3.4").allowed).toBe(true);

    const blocked = limiter.check("1.2.3.4");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(60);

    // Advance past window
    now += 60_001;
    const resetRes = limiter.check("1.2.3.4");
    expect(resetRes.allowed).toBe(true);
    expect(resetRes.remaining).toBe(2);
  });

  it("prunes expired buckets when size exceeds 500", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({
      windowMs: 1_000,
      maxRequests: 5,
      now: () => now,
    });

    for (let i = 0; i < 505; i++) {
      limiter.check(`ip-${i}`);
    }
    expect(limiter.size()).toBe(505);

    now += 2_000;
    limiter.check("fresh-ip");
    expect(limiter.size()).toBe(1);
  });
});
