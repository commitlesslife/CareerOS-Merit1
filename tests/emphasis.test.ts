import { describe, expect, it } from "vitest";
import { toTextRuns } from "@/lib/client/emphasis";

describe("toTextRuns", () => {
  it("turns **bold** markers into bold runs and keeps the rest as plain text", () => {
    expect(toTextRuns("1. **Test Drive**: try a career.")).toEqual([
      { text: "1. ", bold: false },
      { text: "Test Drive", bold: true },
      { text: ": try a career.", bold: false },
    ]);
  });

  it("leaves text without markers as one plain run", () => {
    expect(toTextRuns("Start with Python.")).toEqual([{ text: "Start with Python.", bold: false }]);
  });

  it("shows '* ' list markers as bullets, keeping line breaks", () => {
    expect(toTextRuns("Options:\n* MPC\n  * BiPC")).toEqual([
      { text: "Options:\n• MPC\n  • BiPC", bold: false },
    ]);
  });

  it("leaves an unmatched marker as it is rather than guessing", () => {
    expect(toTextRuns("2 ** 3 is eight")).toEqual([{ text: "2 ** 3 is eight", bold: false }]);
  });

  it("never interprets HTML: tags stay literal text", () => {
    const runs = toTextRuns("**<b>hi</b>**");
    expect(runs).toEqual([{ text: "<b>hi</b>", bold: true }]);
  });
});
