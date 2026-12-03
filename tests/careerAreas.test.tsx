// @vitest-environment jsdom
import React from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CareerAreasGrid } from "@/components/career-areas/CareerAreasGrid";
import { CAREER_AREAS, careerArea } from "@/lib/career-areas";
import { BASE_CAMP, CHAPTERS } from "@/lib/journey";

const PAGES = new Set<string>([BASE_CAMP.href, ...CHAPTERS.map((c) => c.href)]);

describe("career areas", () => {
  it("lists the eight problem-statement areas in order", () => {
    expect(CAREER_AREAS.map((a) => a.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("links every area only to pages that exist", () => {
    for (const area of CAREER_AREAS) {
      expect(area.links.length).toBeGreaterThan(0);
      for (const link of area.links) expect(PAGES).toContain(link.href);
    }
  });

  it("gives every chapter a known area", () => {
    for (const chapter of CHAPTERS) expect(careerArea(chapter.area)).toBeDefined();
  });

  it("renders each area with links to its screens", () => {
    render(<CareerAreasGrid headingId="areas" title="Your Career OS" />);
    const section = screen.getByRole("region", { name: "Your Career OS" });
    expect(within(section).getAllByRole("heading", { level: 3 })).toHaveLength(8);
    const opportunities = screen.getByRole("list", { name: "Open Discover opportunities" });
    expect(within(opportunities).getByRole("link", { name: "Opportunity radar" })).toHaveAttribute(
      "href",
      "/agent"
    );
  });
});
