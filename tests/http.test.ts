import { afterEach, describe, expect, it, vi } from "vitest";
import { AI_RETRY_DELAY_MS, ApiError, newId, postJson, postJsonWithRetry } from "@/lib/client/http";

function stubFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("postJson", () => {
  it("sends the body as JSON and returns the parsed response", async () => {
    const fetchMock = stubFetch(Response.json({ ok: true, value: 42 }));

    const result = await postJson<{ value: number }>("/api/x", { a: 1 });

    expect(result).toEqual({ ok: true, value: 42 });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/x",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ a: 1 }),
      })
    );
  });

  it("throws an ApiError carrying the server message and status on 4xx", async () => {
    stubFetch(Response.json({ ok: false, error: "Validation failed." }, { status: 400 }));

    const error = await postJson("/api/x", {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ message: "Validation failed.", status: 400 });
  });

  it("falls back to a generic message when the error body is not JSON", async () => {
    stubFetch(new Response("<html>Bad gateway</html>", { status: 502 }));

    const error = await postJson("/api/x", {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      message: "Something went wrong. Please try again.",
      status: 502,
    });
  });
});

describe("postJsonWithRetry", () => {
  const busy = () => Response.json({ ok: false, error: "AI busy" }, { status: 503 });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("tries once more after a 503, after a short wait", async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(busy())
      .mockResolvedValueOnce(Response.json({ ok: true, value: 1 }));
    vi.stubGlobal("fetch", fetchMock);

    const pending = postJsonWithRetry<{ value: number }>("/api/x", {});
    await vi.advanceTimersByTimeAsync(AI_RETRY_DELAY_MS - 1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);

    await expect(pending).resolves.toEqual({ ok: true, value: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("gives up after the second 503", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async () => busy())
    );

    const pending = postJsonWithRetry("/api/x", {}).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(AI_RETRY_DELAY_MS);

    expect(await pending).toMatchObject({ status: 503 });
  });

  it("does not retry other errors", async () => {
    const fetchMock = stubFetch(Response.json({ ok: false, error: "Bad" }, { status: 400 }));
    await expect(postJsonWithRetry("/api/x", {})).rejects.toMatchObject({ status: 400 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("stops waiting when the request is aborted", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockImplementation(async () => busy());
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const pending = postJsonWithRetry("/api/x", {}, controller.signal).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(10);
    controller.abort();

    expect(await pending).toBeInstanceOf(DOMException);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("newId", () => {
  it("starts with the given prefix", () => {
    expect(newId("td")).toMatch(/^td-/);
  });

  it("produces a different id each call", () => {
    expect(newId("td")).not.toBe(newId("td"));
  });
});
