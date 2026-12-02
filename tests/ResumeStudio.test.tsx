// @vitest-environment jsdom
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ResumeStudio } from "@/components/resume/ResumeStudio";
import { DEMO_PERSONAS } from "@/lib/demo";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";

const KIT = {
  headline: "Aspiring frontend developer",
  about: "I build accessible web apps.",
  elevatorPitch: "Hi, I'm Arjun from Hyderabad.",
  summary: "Third-year CSE student focused on React.",
  verifiedSkills: ["React"],
  learningSkills: ["Node.js"],
  projects: [{ title: "Hostel complaint tracker", bullets: ["Built with React and Express"] }],
  education: "B.Tech CSE (3rd Year), MLR Institute of Technology (Tier-3)",
  generatedAt: "2026-12-03T05:00:00.000Z",
};

function renderStudio() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_PERSONAS.arjun));
  return render(
    <ProfileProvider>
      <ResumeStudio />
    </ProfileProvider>
  );
}

describe("ResumeStudio", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("starts with an empty state", () => {
    renderStudio();
    expect(screen.getByText("No resume yet")).toBeInTheDocument();
  });

  it("drafts a resume, marks verified skills and saves the kit", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ ok: true, kit: KIT }), { status: 200 }))
    );
    const user = userEvent.setup();
    renderStudio();

    const role = screen.getByLabelText(/Role you're aiming for/);
    await user.clear(role);
    await user.type(role, "Frontend Intern");
    await user.click(screen.getByRole("button", { name: /Draft my resume/ }));

    const resume = await screen.findByRole("article", { name: /Resume for Arjun/ });
    expect(resume).toHaveTextContent("Hostel complaint tracker");
    expect(screen.getByText("(verified)", { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy Headline" })).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
      expect(saved.identityKit.headline).toBe(KIT.headline);
    });
  });
});
