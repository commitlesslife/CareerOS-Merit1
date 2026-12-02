import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/resume-import/route";
import { matchOption, toOnboardingPrefill } from "@/lib/features/resume-import/prefill";
import { buildResumeImportPrompt } from "@/lib/features/resume-import/prompts";
import type { ResumeExtract } from "@/lib/features/resume-import/schemas";
import { generateJSON } from "@/lib/gemini";

vi.mock("@/lib/gemini", () => ({ generateJSON: vi.fn() }));

const EXTRACT: ResumeExtract = {
  name: "Kiran",
  educationLevel: "undergrad",
  course: "b.tech",
  specialisation: "CSE",
  year: "3rd year",
  college: "Govt. Engineering College",
  city: "Warangal",
  state: "telangana",
  interests: ["coding", "Space travel", "Coding"],
  strengths: ["Curious"],
  favouriteSubjects: [],
  githubUsername: "kiran-dev",
  goals: "",
};

const RESUME_TEXT =
  "Kiran · B.Tech CSE, 3rd year · Govt. Engineering College, Warangal, Telangana. " +
  "Projects: attendance app in React. github.com/kiran-dev";

let requestCounter = 0;
function post(body: unknown): Request {
  requestCounter += 1;
  return new Request("http://localhost/api/resume-import", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.9.0.${requestCounter}` },
    body: JSON.stringify(body),
  });
}

describe("toOnboardingPrefill", () => {
  it("snaps answers to the form's own options and composes the branch", () => {
    expect(toOnboardingPrefill(EXTRACT)).toEqual({
      name: "Kiran",
      educationLevel: "undergrad",
      branch: "B.Tech CSE (3rd Year)",
      college: "Govt. Engineering College",
      city: "Warangal",
      state: "Telangana",
      interests: ["Coding"],
      strengths: ["Curious"],
      githubUsername: "kiran-dev",
    });
  });

  it("leaves out empty and invalid answers so nothing typed is wiped", () => {
    const prefill = toOnboardingPrefill({
      ...EXTRACT,
      name: " ",
      state: "Atlantis",
      githubUsername: "not a username!",
    });
    expect(prefill).not.toHaveProperty("name");
    expect(prefill).not.toHaveProperty("state");
    expect(prefill).not.toHaveProperty("githubUsername");
    expect(prefill).not.toHaveProperty("favouriteSubjects");
  });

  it("reads school stages from the board or stream", () => {
    expect(
      toOnboardingPrefill({ ...EXTRACT, educationLevel: "class10", course: "cbse" }).branch
    ).toBe("CBSE (Class 10 completed)");
    expect(
      toOnboardingPrefill({
        ...EXTRACT,
        educationLevel: "intermediate",
        course: "MPC",
        year: "2nd Year",
      }).branch
    ).toBe("Intermediate MPC (2nd Year)");
  });

  it("matches options without caring about case or spaces", () => {
    expect(matchOption("  final year ", ["Final Year"])).toBe("Final Year");
    expect(matchOption("Sophomore", ["2nd Year"])).toBe("");
  });
});

describe("buildResumeImportPrompt", () => {
  it("fences pasted text as untrusted data", () => {
    const prompt = buildResumeImportPrompt({ kind: "text", text: RESUME_TEXT });
    expect(prompt).toContain("<<<resume>>>");
    expect(prompt).toContain(RESUME_TEXT);
  });

  it("points at the attachment for PDFs", () => {
    expect(buildResumeImportPrompt({ kind: "pdf", data: "JVBERi0x" })).toContain("attached PDF");
  });
});

describe("POST /api/resume-import", () => {
  beforeEach(() => vi.mocked(generateJSON).mockReset());

  it("returns cleaned answers from pasted text", async () => {
    vi.mocked(generateJSON).mockResolvedValueOnce(EXTRACT);
    const res = await POST(post({ kind: "text", text: RESUME_TEXT }));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.prefill.branch).toBe("B.Tech CSE (3rd Year)");
    expect(vi.mocked(generateJSON).mock.calls[0]?.[2]?.attachments).toBeUndefined();
  });

  it("sends an uploaded PDF to the model as an attachment", async () => {
    vi.mocked(generateJSON).mockResolvedValueOnce(EXTRACT);
    const data = Buffer.from("%PDF-1.7 fake resume").toString("base64");
    const res = await POST(post({ kind: "pdf", data }));

    expect(res.status).toBe(200);
    expect(vi.mocked(generateJSON).mock.calls[0]?.[2]?.attachments).toEqual([
      { mimeType: "application/pdf", data },
    ]);
  });

  it("rejects files that are not PDFs and text that is too short", async () => {
    const notPdf = Buffer.from("MZ executable").toString("base64");
    expect((await POST(post({ kind: "pdf", data: notPdf }))).status).toBe(400);
    expect((await POST(post({ kind: "text", text: "Kiran" }))).status).toBe(400);
    expect(generateJSON).not.toHaveBeenCalled();
  });
});
