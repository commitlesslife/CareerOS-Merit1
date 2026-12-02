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

/** Creates a random id usable in both browser and server runtimes. */
export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}
