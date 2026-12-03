import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";

async function headerMap(): Promise<Map<string, string>> {
  const rules = (await nextConfig.headers?.()) ?? [];
  const all = rules.find((r) => r.source === "/:path*")?.headers ?? [];
  return new Map(all.map((h) => [h.key, h.value]));
}

function directive(csp: string, name: string): string {
  return (
    csp
      .split(";")
      .map((d) => d.trim())
      .find((d) => d.startsWith(`${name} `)) ?? ""
  );
}

describe("security headers", () => {
  it("sends the hardening headers on every route", async () => {
    const headers = await headerMap();
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Permissions-Policy")).toContain("microphone=(self)");
    expect(headers.get("Strict-Transport-Security")).toMatch(/^max-age=\d{8}/);
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("keeps the content security policy tight", async () => {
    const csp = (await headerMap()).get("Content-Security-Policy") ?? "";
    expect(directive(csp, "default-src")).toBe("default-src 'self'");
    expect(directive(csp, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(csp, "script-src")).not.toContain("unsafe-eval");
  });

  it("allows exactly what Google sign-in through Firebase needs", async () => {
    const csp = (await headerMap()).get("Content-Security-Policy") ?? "";
    expect(directive(csp, "script-src")).toContain("https://apis.google.com");
    expect(directive(csp, "frame-src")).toContain("https://*.firebaseapp.com");
    expect(directive(csp, "connect-src")).toContain("https://identitytoolkit.googleapis.com");
  });
});
