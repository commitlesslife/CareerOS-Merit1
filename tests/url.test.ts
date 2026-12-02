import { describe, expect, it } from "vitest";
import { isSafeHttpsUrl } from "@/lib/url";

describe("isSafeHttpsUrl", () => {
  it("accepts public https URLs", () => {
    expect(isSafeHttpsUrl("https://scholarships.gov.in/")).toBe(true);
    expect(isSafeHttpsUrl("https://www.sih.gov.in/path?q=1")).toBe(true);
  });

  it("rejects http, javascript:, localhost, private IPs, and credentials", () => {
    expect(isSafeHttpsUrl("http://example.com")).toBe(false);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsUrl("https://localhost:3000")).toBe(false);
    expect(isSafeHttpsUrl("https://127.0.0.1/admin")).toBe(false);
    expect(isSafeHttpsUrl("https://10.0.0.5/internal")).toBe(false);
    expect(isSafeHttpsUrl("https://192.168.1.1")).toBe(false);
    expect(isSafeHttpsUrl("https://user:pass@example.com")).toBe(false);
  });
});
