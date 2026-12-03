/**
 * The eight areas a Career OS has to cover, in the problem statement's own words,
 * and the CareerOS screens that deliver each one.
 *
 * The brief: "Build an AI-Powered Career OS — a personalised, intelligent career ecosystem
 * that helps individuals discover their potential, make informed career decisions, build
 * relevant skills, gain practical experience and achieve their professional aspirations."
 *
 * Chapters point back here so a student (or a judge) can always see which part of the
 * journey a screen serves. The mapping to pages, routes and tests is in
 * docs/PROBLEM-STATEMENT.md.
 */
export interface CareerAreaLink {
  href: string;
  label: string;
}

export interface CareerArea {
  id: number;
  title: string;
  question: string;
  /** One line on how CareerOS covers the area. */
  summary: string;
  links: readonly CareerAreaLink[];
}

export const CAREER_AREAS: readonly CareerArea[] = [
  {
    id: 1,
    title: "Discover your career",
    question: "Where should I start?",
    summary: "Interest quiz, AI career test drives and side-by-side futures after Class 10 or 12.",
    links: [
      { href: "/onboard", label: "My Profile" },
      { href: "/test-drive", label: "Test Drive" },
      { href: "/futures", label: "Parallel Futures" },
    ],
  },
  {
    id: 2,
    title: "Build your career roadmap",
    question: "What's next?",
    summary: "A step-by-step route with milestones, alternative paths and reroutes.",
    links: [
      { href: "/roadmap", label: "Roadmap" },
      { href: "/futures", label: "Parallel Futures" },
    ],
  },
  {
    id: 3,
    title: "Learn & upskill",
    question: "What should I learn?",
    summary: "Skill-gap tracking, curated courses and certifications, and a daily plan.",
    links: [
      { href: "/roadmap", label: "Courses & certifications" },
      { href: "/gap", label: "Gap Compiler" },
      { href: "/base-camp", label: "Plan my day" },
    ],
  },
  {
    id: 4,
    title: "Build & showcase",
    question: "What can I create?",
    summary: "Project ideas per role, a GitHub audit that verifies skills and a public portfolio.",
    links: [{ href: "/proof", label: "Proof of Work" }],
  },
  {
    id: 5,
    title: "Discover opportunities",
    question: "Where can I participate?",
    summary: "Hackathons, competitions, open source, scholarships, internships and events.",
    links: [{ href: "/agent", label: "Opportunity radar" }],
  },
  {
    id: 6,
    title: "Build your professional identity",
    question: "How do I present myself?",
    summary: "Resume, LinkedIn headline and About, elevator pitch and mock interviews.",
    links: [
      { href: "/resume", label: "Resume Studio" },
      { href: "/interview", label: "Interview Coach" },
    ],
  },
  {
    id: 7,
    title: "Get internships & jobs",
    question: "How do I get selected?",
    summary: "A hireability score per job, an application tracker and deadline reminders.",
    links: [
      { href: "/gap", label: "Gap Compiler" },
      { href: "/agent", label: "Application tracker" },
    ],
  },
  {
    id: 8,
    title: "Your personal AI career agent",
    question: "Make everything connected.",
    summary: "An agent team that plans each week and alerts you, with every decision left to you.",
    links: [{ href: "/agent", label: "Agent HQ" }],
  },
];

/** The area with the given id; ids are 1–8 as in the problem statement. */
export function careerArea(id: number): CareerArea | undefined {
  return CAREER_AREAS.find((area) => area.id === id);
}
