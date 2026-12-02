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

/** A request-pipeline step: either the value to continue with, or the response to stop with. */
type Step<T> = { ok: true; value: T } | { ok: false; response: NextResponse };

const TOO_LARGE = "Request body exceeds maximum allowed size.";

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

/** Every failure uses the same `{ ok: false, error }` shape so clients handle one format. */
function errorResponse(error: string, status: number, headers?: HeadersInit): NextResponse {
  return NextResponse.json({ ok: false, error }, { status, headers });
}

/** Stops abusive callers before any body is read. */
function rejectIfRateLimited(
  req: Request,
  limiter: RateLimiter,
  rateLimitKey: WithApiOptions["rateLimitKey"]
): NextResponse | null {
  const rate = limiter.check(rateLimitKey ? rateLimitKey(req) : getClientIp(req));
  if (rate.allowed) return null;
  return errorResponse("Too many requests. Please try again shortly.", 429, {
    "Retry-After": String(rate.retryAfterSeconds),
  });
}

/** Cheap early exit when the client already declares a body larger than we accept. */
function rejectIfDeclaredTooLarge(req: Request, maxBodyBytes: number): NextResponse | null {
  const header = req.headers.get("content-length");
  if (!header) return null;
  const declared = Number(header);
  return Number.isFinite(declared) && declared > maxBodyBytes
    ? errorResponse(TOO_LARGE, 413)
    : null;
}

/** Reads the body as text and enforces the size cap on the actual bytes, not the header. */
async function readBody(req: Request, maxBodyBytes: number): Promise<Step<string>> {
  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch (err) {
    logError("api:readBody", err);
    return { ok: false, response: errorResponse("Unable to read request body.", 400) };
  }
  if (Buffer.byteLength(rawBody, "utf8") > maxBodyBytes) {
    return { ok: false, response: errorResponse(TOO_LARGE, 413) };
  }
  return { ok: true, value: rawBody };
}

/** Parses JSON and validates it, reporting only the first issue so messages stay short. */
function parseInput<TInput>(schema: ZodType<TInput>, rawBody: string): Step<TInput> {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return { ok: false, response: errorResponse("Invalid JSON body.", 400) };
  }
  const validated = schema.safeParse(parsedJson);
  if (validated.success) return { ok: true, value: validated.data };

  const firstIssue = validated.error.issues[0];
  const fieldPath = firstIssue?.path?.length ? firstIssue.path.join(".") : "body";
  const message = firstIssue?.message ?? "Invalid input";
  return {
    ok: false,
    response: errorResponse(`Validation failed (${fieldPath}: ${message}).`, 400),
  };
}

/**
 * Maps a handler failure to a response. Only errors branded as user-facing
 * reveal their message; everything else gets a generic text so internals never leak.
 */
function handlerErrorResponse(err: unknown): NextResponse {
  if (isUserFacingError(err)) return errorResponse(err.message, err.status);
  logError("api:handler", err);
  if (err instanceof AIUnavailableError) {
    return errorResponse("AI service is temporarily unavailable. Please try again shortly.", 503);
  }
  return errorResponse("Something went wrong. Please try again.", 500);
}

export function withApi<TInput, TOutput>(
  schema: ZodType<TInput>,
  handler: (input: TInput, req: Request) => Promise<TOutput>,
  opts: WithApiOptions = {}
) {
  const limiter = opts.rateLimiter ?? aiRateLimiter;
  const maxBodyBytes = opts.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;

  return async function routeHandler(req: Request): Promise<NextResponse> {
    const rejection =
      rejectIfRateLimited(req, limiter, opts.rateLimitKey) ??
      rejectIfDeclaredTooLarge(req, maxBodyBytes);
    if (rejection) return rejection;

    const body = await readBody(req, maxBodyBytes);
    if (!body.ok) return body.response;
    const input = parseInput(schema, body.value);
    if (!input.ok) return input.response;

    try {
      const result = await handler(input.value, req);
      return result instanceof NextResponse ? result : NextResponse.json(result);
    } catch (err) {
      return handlerErrorResponse(err);
    }
  };
}
