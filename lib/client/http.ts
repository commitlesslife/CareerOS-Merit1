/** Error thrown when an API route responds with a non-2xx status. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const FALLBACK_ERROR = "Something went wrong. Please try again.";

/**
 * POSTs JSON to an internal API route and returns the parsed response.
 * Server error messages are already sanitized, so they are safe to surface.
 */
export async function postJson<TResponse>(
  url: string,
  body: unknown,
  signal?: AbortSignal
): Promise<TResponse> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON response; handled below.
  }

  if (!res.ok) {
    const message =
      json && typeof json === "object" && "error" in json && typeof json.error === "string"
        ? json.error
        : FALLBACK_ERROR;
    throw new ApiError(message, res.status);
  }

  return json as TResponse;
}

/** How long to wait before the one automatic retry when the AI is briefly unavailable. */
export const AI_RETRY_DELAY_MS = 3_000;

/** Waits, but stops early (rejecting) if the request is aborted meanwhile. */
function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true }
    );
  });
}

/**
 * Like postJson, but tries once more after a 503: the server has already tried every model and
 * key, and quotas often recover within seconds. A 503 means nothing was changed, so it is safe.
 */
export async function postJsonWithRetry<TResponse>(
  url: string,
  body: unknown,
  signal?: AbortSignal
): Promise<TResponse> {
  try {
    return await postJson<TResponse>(url, body, signal);
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 503 || signal?.aborted) throw err;
    await wait(AI_RETRY_DELAY_MS, signal);
    return postJson<TResponse>(url, body, signal);
  }
}

/** Creates a random id usable in both browser and server runtimes. */
export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}
