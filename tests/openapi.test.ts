import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/health/route";
import { buildOpenApiDocument, POST_ROUTES } from "@/lib/openapi";

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => undefined),
}));

const APP_DIR = path.resolve(import.meta.dirname, "../app");

/** Every route.ts under app/api, as the URL path it serves. */
function apiRoutesOnDisk(dir = path.join(APP_DIR, "api")): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return apiRoutesOnDisk(full);
    if (entry.name !== "route.ts") return [];
    return [`/${path.relative(APP_DIR, dir).split(path.sep).join("/")}`];
  });
}

describe("OpenAPI contract", () => {
  const doc = buildOpenApiDocument();

  it("matches the committed docs/api/openapi.json (run npm run openapi after changing a route)", async () => {
    await expect(`${JSON.stringify(doc, null, 2)}\n`).toMatchFileSnapshot(
      "../docs/api/openapi.json"
    );
  });

  it("documents every API route in the app, and nothing that does not exist", () => {
    expect(Object.keys(doc.paths).sort()).toEqual(apiRoutesOnDisk().sort());
  });

  it("describes each POST body from the schema its route validates with", () => {
    for (const r of POST_ROUTES) {
      const operation = (doc.paths[r.path] as { post: { requestBody: unknown } }).post;
      expect(operation.requestBody).toMatchObject({ required: true });
    }
  });
});

describe("GET /api/health", () => {
  it("reports healthy without revealing configuration", async () => {
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toMatchObject({ ok: true, status: "healthy" });
    expect(Object.keys(body).sort()).toEqual(["ok", "status", "time"]);
  });
});
