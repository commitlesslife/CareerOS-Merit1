import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/firebase-config/route";
import { DEMO_PERSONAS } from "@/lib/demo";
import { readFirebaseConfig } from "@/lib/firebase/config";
import { PortfolioSchema, portfolioUrl, toPortfolio } from "@/lib/firebase/portfolio";

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => undefined),
}));

const FULL_ENV = {
  FIREBASE_API_KEY: "public-web-api-key-1234",
  FIREBASE_AUTH_DOMAIN: "careeros-merit.firebaseapp.com",
  FIREBASE_PROJECT_ID: "careeros-merit",
  FIREBASE_APP_ID: "1:123:web:abc",
};

describe("readFirebaseConfig", () => {
  it("is disabled unless every value is set", () => {
    expect(readFirebaseConfig({})).toEqual({ enabled: false });
    expect(readFirebaseConfig({ ...FULL_ENV, FIREBASE_APP_ID: "" })).toEqual({ enabled: false });
  });

  it("returns the trimmed web config when complete", () => {
    const result = readFirebaseConfig({ ...FULL_ENV, FIREBASE_PROJECT_ID: "  careeros-merit " });
    expect(result).toEqual({
      enabled: true,
      config: {
        apiKey: FULL_ENV.FIREBASE_API_KEY,
        authDomain: FULL_ENV.FIREBASE_AUTH_DOMAIN,
        projectId: "careeros-merit",
        appId: FULL_ENV.FIREBASE_APP_ID,
      },
    });
  });
});

describe("GET /api/firebase-config", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("reports sign-in as off when the server has no config", async () => {
    vi.stubEnv("FIREBASE_API_KEY", "");
    const res = await GET();
    expect(await res.json()).toEqual({ enabled: false });
  });

  it("serves the public config at request time", async () => {
    for (const [key, value] of Object.entries(FULL_ENV)) vi.stubEnv(key, value);
    const body = await (await GET()).json();
    expect(body.enabled).toBe(true);
    expect(body.config.projectId).toBe("careeros-merit");
  });
});

describe("public portfolio", () => {
  const arjun = DEMO_PERSONAS.arjun;

  it("never includes private profile fields", () => {
    const portfolio = toPortfolio(arjun, "uid-123", "2026-12-03T00:00:00.000Z");
    const text = JSON.stringify(portfolio);
    expect(Object.keys(portfolio).sort()).toEqual(Object.keys(PortfolioSchema.shape).sort());
    expect(text).not.toContain(arjun.goals);
    expect(text).not.toContain(arjun.githubUsername);
    expect(portfolio).not.toHaveProperty("age");
    expect(portfolio).not.toHaveProperty("telegramChatId");
  });

  it("takes verified skills from the student's records", () => {
    const portfolio = toPortfolio(arjun, "uid-123", "now");
    const verified = arjun.skills.filter((s) => s.verified).map((s) => s.name);
    expect([...portfolio.verifiedSkills].sort()).toEqual([...verified].sort());
    expect(PortfolioSchema.safeParse(portfolio).success).toBe(true);
  });

  it("builds an encoded share link", () => {
    expect(portfolioUrl("https://careeros.cloud.run", "a b")).toBe(
      "https://careeros.cloud.run/portfolio?u=a%20b"
    );
  });
});
