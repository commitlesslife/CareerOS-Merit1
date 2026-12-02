import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, newId, postJson } from "@/lib/client/http";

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

describe("newId", () => {
  it("starts with the given prefix", () => {
    expect(newId("td")).toMatch(/^td-/);
  });

  it("produces a different id each call", () => {
    expect(newId("td")).not.toBe(newId("td"));
  });
});
