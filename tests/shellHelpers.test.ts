import { describe, expect, it } from "vitest";
import { activePersona } from "@/components/shell/PersonaSwitcher";
import { stopMarkerClass } from "@/components/shell/RouteRail";

describe("activePersona", () => {
  it("maps demo profile ids to their persona", () => {
    expect(activePersona("demo-priya")).toBe("priya");
    expect(activePersona("demo-arjun")).toBe("arjun");
  });

  it("returns null for a real student's profile", () => {
    expect(activePersona("local-123")).toBeNull();
    expect(activePersona("")).toBeNull();
  });
});

describe("stopMarkerClass", () => {
  it("marks completed chapters even when they are the current page", () => {
    expect(stopMarkerClass(true, true)).toContain("bg-marigold-400");
    expect(stopMarkerClass(true, false)).toContain("bg-marigold-400");
  });

  it("highlights the current chapter when it is not complete", () => {
    expect(stopMarkerClass(false, true)).toContain("border-brand-500");
  });

  it("dims upcoming chapters", () => {
    expect(stopMarkerClass(false, false)).toBe("border-ink-700 bg-paper text-ink-500");
  });
});
