import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { AIUnavailableError } from "./ai-helpers";
import { isUserFacingError } from "./errors";
import { logError } from "./log";
import { aiRateLimiter, type RateLimiter } from "./rateLimit";

const DEFAULT_MAX_BODY_BYTES = 256 * 1024;

export interface WithApiOptions {
  rateLimiter?: RateLimiter;
  maxBodyBytes?: number;
  rateLimitKey?: (req: Request) => string;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

export function withApi<TInput, TOutput>(
  schema: ZodType<TInput>,
  handler: (input: TInput, req: Request) => Promise<TOutput>,
  opts: WithApiOptions = {}
) {
  const limiter = opts.rateLimiter ?? aiRateLimiter;
  const maxBodyBytes = opts.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;

  return async function routeHandler(req: Request): Promise<NextResponse> {
    const key = opts.rateLimitKey ? opts.rateLimitKey(req) : getClientIp(req);
    const rate = limiter.check(key);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const contentLengthHeader = req.headers.get("content-length");
    if (contentLengthHeader) {
      const declared = Number(contentLengthHeader);
      if (Number.isFinite(declared) && declared > maxBodyBytes) {
        return NextResponse.json(
          { ok: false, error: "Request body exceeds maximum allowed size." },
          { status: 413 }
        );
      }
    }

    let rawBody: string;
    try {
      rawBody = await req.text();
    } catch (err) {
      logError("api:readBody", err);
      return NextResponse.json(
        { ok: false, error: "Unable to read request body." },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(rawBody, "utf8") > maxBodyBytes) {
      return NextResponse.json(
        { ok: false, error: "Request body exceeds maximum allowed size." },
        { status: 413 }
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
    }

    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      const firstIssue = validated.error.issues[0];
      const fieldPath = firstIssue?.path?.length ? firstIssue.path.join(".") : "body";
      const message = firstIssue?.message ?? "Invalid input";
      return NextResponse.json(
        { ok: false, error: `Validation failed (${fieldPath}: ${message}).` },
        { status: 400 }
      );
    }

    try {
      const result = await handler(validated.data, req);
      if (result instanceof NextResponse) {
        return result;
      }
      return NextResponse.json(result);
    } catch (err) {
      if (isUserFacingError(err)) {
        return NextResponse.json({ ok: false, error: err.message }, { status: err.status });
      }
      logError("api:handler", err);
      if (err instanceof AIUnavailableError) {
        return NextResponse.json(
          { ok: false, error: "AI service is temporarily unavailable. Please try again shortly." },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { ok: false, error: "Something went wrong. Please try again." },
        { status: 500 }
      );
    }
  };
}
