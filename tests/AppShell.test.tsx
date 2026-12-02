// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/AppShell";
import { ProfileProvider } from "@/lib/store";

vi.mock("next/navigation", () => ({
  usePathname: () => "/agent",
}));

describe("AppShell", () => {
  it("renders all nav links with accessible names and aria-current on the active link", () => {
    render(
      <ProfileProvider>
        <AppShell title="Career Agent HQ" description="Test">
          <div>Body</div>
        </AppShell>
      </ProfileProvider>
    );

    const agentLinks = screen.getAllByRole("link", { name: /Agent HQ/i });
    expect(agentLinks.length).toBeGreaterThan(0);
    for (const link of agentLinks) {
      expect(link).toHaveAttribute("aria-current", "page");
    }

    const expectedLabels = [
      "My Profile",
      "Test Drive",
      "Parallel Futures",
      "Proof of Work",
      "Gap Compiler",
      "Roadmap",
    ];
    for (const label of expectedLabels) {
      const links = screen.getAllByRole("link", { name: new RegExp(label, "i") });
      expect(links.length).toBeGreaterThan(0);
      expect(links[0]).not.toHaveAttribute("aria-current");
    }
  });

  it("links to Base Camp above the chapters", () => {
    render(
      <ProfileProvider>
        <AppShell title="Career Agent HQ">
          <div>Body</div>
        </AppShell>
      </ProfileProvider>
    );
    for (const link of screen.getAllByRole("link", { name: /Base Camp/ })) {
      expect(link).toHaveAttribute("href", "/base-camp");
      expect(link).not.toHaveAttribute("aria-current");
    }
  });
});
