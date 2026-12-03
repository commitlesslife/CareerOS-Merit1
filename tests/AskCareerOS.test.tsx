// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AskCareerOS } from "@/components/ask/AskCareerOS";
import { showsAskCareerOS } from "@/lib/journey";
import { ProfileProvider } from "@/lib/store";

const pathname = vi.hoisted(() => ({ current: "/roadmap" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

function renderAsk() {
  return render(
    <ProfileProvider>
      <AskCareerOS />
    </ProfileProvider>
  );
}

describe("showsAskCareerOS", () => {
  it("appears on workspace pages only", () => {
    expect(showsAskCareerOS("/base-camp")).toBe(true);
    expect(showsAskCareerOS("/roadmap")).toBe(true);
    expect(showsAskCareerOS("/account")).toBe(true);
    expect(showsAskCareerOS("/agent")).toBe(false);
    expect(showsAskCareerOS("/onboard")).toBe(false);
    expect(showsAskCareerOS("/")).toBe(false);
    expect(showsAskCareerOS("/portfolio")).toBe(false);
  });
});

describe("AskCareerOS", () => {
  beforeEach(() => {
    pathname.current = "/roadmap";
    window.localStorage.clear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("renders nothing where it is not wanted", () => {
    pathname.current = "/portfolio";
    renderAsk();
    expect(screen.queryByRole("button", { name: "Ask CareerOS" })).not.toBeInTheDocument();
  });

  it("opens the chat, then closes with Escape and returns focus", async () => {
    const user = userEvent.setup();
    renderAsk();
    const toggle = screen.getByRole("button", { name: "Ask CareerOS" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: "Ask CareerOS" })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Ask CareerOS" })).toBeInTheDocument();
    expect(screen.getByLabelText("Ask your Career Agent")).toBeInTheDocument();
    // The problem statement's "ultimate challenge" is one tap away.
    expect(
      screen.getByRole("button", { name: /I don't know what career to choose/ })
    ).toBeInTheDocument();

    await user.click(screen.getByLabelText("Ask your Career Agent"));
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("sends the question to the Career Agent with the student's profile", async () => {
    const fetchMock = vi.fn<typeof fetch>(async (_url, init) => {
      const { profile } = JSON.parse(String(init?.body));
      return new Response(
        JSON.stringify({ ok: true, result: "Focus on DSA.", profile, events: [] }),
        {
          status: 200,
        }
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderAsk();

    await user.click(screen.getByRole("button", { name: "Ask CareerOS" }));
    await user.type(screen.getByLabelText("Ask your Career Agent"), "What next?");
    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(await screen.findByText("Focus on DSA.")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/agent");
  });
});
