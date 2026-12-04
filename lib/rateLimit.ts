export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  now?: () => number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check: (key: string) => RateLimitResult;
  size: () => number;
  reset: () => void;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const PRUNE_THRESHOLD = 500;

export function createRateLimiter(opts: RateLimiterOptions): RateLimiter {
  const nowFn = opts.now ?? (() => Date.now());
  const buckets = new Map<string, Bucket>();

  const prune = (currentTime: number) => {
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= currentTime) {
        buckets.delete(k);
      }
    }
  };

  return {
    check(key: string): RateLimitResult {
      const currentTime = nowFn();
      if (buckets.size > PRUNE_THRESHOLD) {
        prune(currentTime);
      }

      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= currentTime) {
        const resetAt = currentTime + opts.windowMs;
        buckets.set(key, { count: 1, resetAt });
        return {
          allowed: true,
          remaining: Math.max(0, opts.maxRequests - 1),
          retryAfterSeconds: Math.ceil(opts.windowMs / 1000),
        };
      }

      if (existing.count >= opts.maxRequests) {
        const retryMs = Math.max(0, existing.resetAt - currentTime);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil(retryMs / 1000)),
        };
      }

      existing.count += 1;
      const retryMs = Math.max(0, existing.resetAt - currentTime);
      return {
        allowed: true,
        remaining: Math.max(0, opts.maxRequests - existing.count),
        retryAfterSeconds: Math.max(1, Math.ceil(retryMs / 1000)),
      };
    },
    size: () => buckets.size,
    reset: () => buckets.clear(),
  };
}

export const aiRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

/** Separate budget for read-aloud, which fetches one request per audio chunk. */
export const speechRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 40,
});

/** Separate budget for Telegram, so link polling never eats into the AI budget. */
export const telegramRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 40,
});

/** Webhook calls all come from Telegram's servers, so the per-address budget is generous. */
export const assistantWebhookRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 300,
});

/** Each Telegram chat may ask the Assistant a few AI questions a minute. */
export const assistantChatRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 6,
});
