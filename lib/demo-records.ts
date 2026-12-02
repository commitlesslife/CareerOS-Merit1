import type { Application } from "./features/tracker/records";
import type { InterviewSession } from "./features/interview/records";

/** Demo data for the later chapters (applications and interviews), kept apart from the core personas. */
interface DemoExtras {
  applications: Application[];
  interviewSessions: InterviewSession[];
}

export const PRIYA_EXTRAS: DemoExtras = {
  applications: [
    {
      id: "app-priya-nsp",
      title: "Pre-Matric / Post-Matric Scholarship",
      organisation: "National Scholarship Portal",
      kind: "scholarship",
      status: "saved",
      deadline: "2026-12-31",
      url: "https://scholarships.gov.in",
      notes: "Keep income certificate and Class 10 marks memo ready.",
      updatedAt: "2026-12-02T10:00:00.000Z",
    },
  ],
  interviewSessions: [],
};

export const ARJUN_EXTRAS: DemoExtras = {
  applications: [
    {
      id: "app-arjun-sih",
      title: "Smart India Hackathon — Software Edition",
      organisation: "Ministry of Education",
      kind: "hackathon",
      status: "applied",
      deadline: "2026-12-20",
      url: "https://www.sih.gov.in",
      notes: "Team of 6 formed. Internal round next week.",
      updatedAt: "2026-12-02T09:50:00.000Z",
    },
    {
      id: "app-arjun-intern",
      title: "SDE Intern (Summer 2027)",
      organisation: "Hyderabad product startup",
      kind: "internship",
      status: "saved",
      deadline: "2026-12-15",
      url: "",
      notes: "Apply after the REST API project ships.",
      updatedAt: "2026-12-02T09:55:00.000Z",
    },
  ],
  interviewSessions: [
    {
      id: "iv-arjun-1",
      targetRole: "Software Development Engineer Intern",
      createdAt: "2026-11-28T18:30:00.000Z",
      answers: [
        {
          question: "Walk me through how you would design a URL shortener.",
          kind: "technical",
          answer:
            "I would hash the long URL, store it in a database and redirect with a 301. I'd add a cache for popular links.",
          score: 6,
          strengths: ["Covered the core flow", "Mentioned caching"],
          improvements: [
            "Explain how you avoid hash collisions",
            "Estimate scale before choosing storage",
          ],
          modelAnswer:
            "Clarify scale first, then describe ID generation (base62 counter vs hash with collision checks), a key-value store, a read-through cache, 301 vs 302 trade-offs and analytics as an async pipeline.",
        },
      ],
    },
  ],
};
