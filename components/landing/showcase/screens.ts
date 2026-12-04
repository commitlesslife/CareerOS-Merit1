/** Real CareerOS screens shown on the landing page (captured from the demo students). */
export interface Screen {
  id: string;
  tab: string;
  src: string;
  path: string;
  title: string;
  caption: string;
  alt: string;
}

export const SCREENS: readonly Screen[] = [
  {
    id: "test-drive",
    tab: "Test Drive",
    src: "/landing/test-drive.webp",
    path: "/test-drive",
    title: "Try a career for three minutes",
    caption: "Gemini writes a real day on the job. The Explorer agent watches how you decide.",
    alt: "Career Test Drive: a Data Scientist scenario in Hyderabad, asking for the first step, with three choices.",
  },
  {
    id: "gap-compiler",
    tab: "Gap Compiler",
    src: "/landing/gap-compiler.webp",
    path: "/gap",
    title: "See exactly how ready you are",
    caption: "Paste any job: a Hireability score, the gaps that matter and a four-week sprint.",
    alt: "Gap Compiler report: Hireability 62, the skills already held and five gaps ranked by priority.",
  },
  {
    id: "agent-hq",
    tab: "Agent HQ",
    src: "/landing/agent-hq.webp",
    path: "/agent",
    title: "A team of agents works every week",
    caption: "Planner, Scout and Advocate propose. Nothing changes until you approve it.",
    alt: "Agent HQ: the weekly agent cycle, a roadmap change waiting for approval and a 94% hackathon match.",
  },
  {
    id: "ask-careeros",
    tab: "Ask CareerOS",
    src: "/landing/ask-careeros.webp",
    path: "/base-camp",
    title: "Ask anything, on any page",
    caption: "The Career Agent reads your journey and uses real tools to answer, step by step.",
    alt: "Ask CareerOS guiding a student who has just finished Class 10 through the next steps.",
  },
];

/** How long each screen stays before the showcase moves on by itself. */
export const ADVANCE_MS = 6000;

/** The tab index after a key press, wrapping at both ends; null for keys the tabs ignore. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
  const moves: Record<string, number> = {
    ArrowRight: (current + 1) % count,
    ArrowLeft: (current - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  return key in moves ? moves[key] : null;
}
