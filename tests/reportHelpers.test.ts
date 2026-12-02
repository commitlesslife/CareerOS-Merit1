import { describe, expect, it } from "vitest";
import { scoreTone } from "@/components/gap/report/GapReportParts";
import { bulletsToText } from "@/components/gap/report/ResumeBullets";
import { appendTranscript } from "@/components/speech/appendTranscript";

describe("scoreTone", () => {
  it("uses green from 80, amber from 50 and rose below", () => {
    expect(scoreTone(80)).toContain("emerald");
    expect(scoreTone(79)).toContain("amber");
    expect(scoreTone(50)).toContain("amber");
    expect(scoreTone(49)).toContain("rose");
  });
});

describe("bulletsToText", () => {
  it("prefixes each bullet and puts one per line", () => {
    expect(bulletsToText(["Built X", "Led Y"])).toBe("• Built X\n• Led Y");
  });
});

describe("appendTranscript", () => {
  it("appends dictated text with a single space", () => {
    expect(appendTranscript("I would", "call the lead", 600)).toBe("I would call the lead");
  });

  it("does not start with a space when nothing was typed", () => {
    expect(appendTranscript("", "hello", 600)).toBe("hello");
  });

  it("caps the result at the answer limit", () => {
    expect(appendTranscript("abc", "defgh", 5)).toBe("abc d");
  });
});
