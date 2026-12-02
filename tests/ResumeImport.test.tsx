// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OnboardingForm } from "@/components/onboard/OnboardingForm";
import { ResumeImport } from "@/components/onboard/ResumeImport";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { isPdfFile } from "@/lib/client/files";

const blank: OnboardingInput = {
  name: "",
  age: Number.NaN,
  educationLevel: "class10",
  branch: "",
  college: "",
  city: "",
  state: "",
  language: "en",
  interests: [],
  strengths: [],
  favouriteSubjects: [],
  goals: "",
  githubUsername: "",
};

const PREFILL = {
  name: "Kiran",
  state: "Telangana",
  educationLevel: "undergrad",
  branch: "B.Tech CSE (3rd Year)",
};

function renderForm() {
  return render(
    <OnboardingForm
      initial={blank}
      onSubmit={vi.fn()}
      renderHelper={(prefill) => <ResumeImport onPrefill={prefill} />}
    />
  );
}

describe("ResumeImport", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("pre-fills the steps from pasted resume text", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response(JSON.stringify({ ok: true, prefill: PREFILL }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByText(/Have a resume\?/));
    await user.type(screen.getByLabelText(/paste the text/), "Kiran, B.Tech CSE");
    await user.click(screen.getByRole("button", { name: "Fill from pasted text" }));

    expect(await screen.findByText(/Filled 4 answers/)).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toHaveValue("Kiran");
    expect(screen.getByLabelText("State")).toHaveValue("Telangana");
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      kind: "text",
      text: "Kiran, B.Tech CSE",
    });
  });

  it("shows the server's message when the resume cannot be read", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, error: "That file is not a PDF" }), {
            status: 400,
          })
      )
    );
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByText(/Have a resume\?/));
    await user.type(screen.getByLabelText(/paste the text/), "x");
    await user.click(screen.getByRole("button", { name: "Fill from pasted text" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("That file is not a PDF");
  });

  it("recognises PDFs by type or by name", () => {
    expect(isPdfFile({ type: "application/pdf", name: "cv" })).toBe(true);
    expect(isPdfFile({ type: "", name: "Resume.PDF" })).toBe(true);
    expect(isPdfFile({ type: "text/plain", name: "cv.txt" })).toBe(false);
  });
});
