import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/test-drive/route";
import { DEMO_PERSONAS } from "@/lib/demo";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { generateJSON } from "@/lib/gemini";

vi.mock("@/lib/gemini", () => ({ generateJSON: vi.fn() }));

const student = toProfileBrief(DEMO_PERSONAS.priya);
let requestCounter = 0;

/** Each request uses its own client IP so the shared rate limiter never interferes. */
function post(body: unknown): Request {
  requestCounter += 1;
  return new Request("http://localhost/api/test-drive", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.1.0.${requestCounter}` },
    body: JSON.stringify(body),
  });
}

describe("POST /api/test-drive", () => {
  beforeEach(() => {
    vi.mocked(generateJSON).mockReset();
  });

  it("returns the opening scenario for a start request", async () => {
    vi.mocked(generateJSON).mockResolvedValueOnce({ title: "Night shift" });

    const res = await POST(post({ action: "start", roleId: "er-doctor", student }));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toMatchObject({ ok: true, kind: "opening", step: { title: "Night shift" } });
  });

  it("rejects an unknown role id with 400", async () => {
    const res = await POST(post({ action: "start", roleId: "astronaut", student }));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.ok).toBe(false);
    expect(generateJSON).not.toHaveBeenCalled();
  });
});
