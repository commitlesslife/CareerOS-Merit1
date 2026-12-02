// @vitest-environment jsdom
import React from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SkillGraph } from "@/components/SkillGraph";
import type { SkillNode } from "@/lib/types";

describe("SkillGraph", () => {
  it("shows an empty message when there are no skills", () => {
    render(<SkillGraph skills={[]} />);

    expect(screen.getByText("No skills recorded yet.")).toBeInTheDocument();
  });

  it("lists verified skills first, then by level", () => {
    const skills: SkillNode[] = [
      { name: "Excel", level: 90, verified: false },
      { name: "Python", level: 50, verified: true },
      { name: "SQL", level: 70, verified: false },
      { name: "React", level: 80, verified: true },
    ];
    render(<SkillGraph skills={skills} />);

    const names = screen
      .getAllByRole("listitem")
      .map((li) => within(li).getAllByRole("progressbar")[0].getAttribute("aria-label"));

    expect(names).toEqual([
      "React level, verified",
      "Python level, verified",
      "Excel level",
      "SQL level",
    ]);
  });

  it("labels each skill as Verified or Self-reported", () => {
    render(
      <SkillGraph
        skills={[
          { name: "Python", level: 50, verified: true },
          { name: "SQL", level: 70, verified: false },
        ]}
      />
    );

    const [python, sql] = screen.getAllByRole("listitem");
    expect(within(python).getByText("Verified")).toBeInTheDocument();
    expect(within(python).queryByText("Self-reported")).not.toBeInTheDocument();
    expect(within(sql).getByText("Self-reported")).toBeInTheDocument();
  });

  it("exposes the level through an accessible progressbar and shows evidence", () => {
    render(
      <SkillGraph
        skills={[{ name: "Python", level: 64, verified: true, evidence: "Audited api.py" }]}
      />
    );

    const bar = screen.getByRole("progressbar", { name: "Python level, verified" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("64/100")).toBeInTheDocument();
    expect(screen.getByText("Audited api.py")).toBeInTheDocument();
  });
});
