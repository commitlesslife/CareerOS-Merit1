import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ChapterArt } from "@/components/landing/ChapterArt";
import { Reveal } from "@/components/landing/Reveal";

interface StoryChapter {
  n: string;
  question: string;
  title: string;
  story: string;
  href: string;
  tag: string;
}

/** The product told as one student's story — Priya, just out of Class 10. */
const STORY: StoryChapter[] = [
  {
    n: "01",
    question: "What fits me?",
    title: "She tries the job before choosing it.",
    story:
      "Priya spends three minutes as a night-shift ER doctor at a Hyderabad hospital, then as a medical illustrator. The Explorer agent watches how she decides — not what she ticks on a quiz.",
    href: "/test-drive",
    tag: "Career Test Drive",
  },
  {
    n: "02",
    question: "Which future do I choose?",
    title: "She sees both futures side by side — and so do her parents.",
    story:
      "MBBS vs medical illustration: exams, ₹ cost, years to first salary, a day at 25. Then a one-page brief for her parents, in Telugu, that answers their real worry first.",
    href: "/futures",
    tag: "Parallel Futures · Parent Mode",
  },
  {
    n: "03",
    question: "How do I get there?",
    title: "Her roadmap reroutes like a GPS.",
    story:
      "Miss a milestone and nothing breaks — the Planner recalculates a new route that still reaches the goal, and waits for her to approve it.",
    href: "/roadmap",
    tag: "Career GPS Roadmap",
  },
  {
    n: "04",
    question: "Can I prove my skills?",
    title: "Years later, her skills are proven, not claimed.",
    story:
      "The Verifier reads her real GitHub code and asks her to defend it in a short voice viva. Only then is a skill marked Verified.",
    href: "/proof",
    tag: "Proof of Work",
  },
  {
    n: "05",
    question: "Am I ready for the job?",
    title: "She knows exactly what stands between her and the offer.",
    story:
      "Paste any job description: a Hireability score, the real gaps, a four-week sprint and truthful resume bullets — pushed straight into her roadmap.",
    href: "/gap",
    tag: "Dream Job Gap Compiler",
  },
  {
    n: "06",
    question: "How do I present myself?",
    title: "Her resume tells the truth, and it is still impressive.",
    story:
      "The Advocate writes her resume, LinkedIn headline and a 30-second pitch only from work she has actually done. Verified skills carry a check mark.",
    href: "/resume",
    tag: "Resume Studio",
  },
  {
    n: "07",
    question: "Can I crack the interview?",
    title: "She rehearses the interview before it counts.",
    story:
      "The Coach asks five questions pitched at her level, listens to her spoken answers, scores each one and shows her a stronger version to try again.",
    href: "/interview",
    tag: "Interview Coach",
  },
];

function ChapterItem({ chapter }: { chapter: StoryChapter }) {
  return (
    <li className="relative">
      <Reveal>
        <span
          aria-hidden="true"
          className="story-dot absolute top-1 -left-[2.65rem] flex h-8 w-8 items-center justify-center rounded-full border-2 border-brand-500 bg-surface font-mono text-xs text-brand-400 sm:-left-[3.65rem]"
        >
          {chapter.n}
        </span>
        <Link
          href={chapter.href}
          className="group grid gap-2 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 md:grid-cols-[12rem_1fr_11rem] md:items-start md:gap-8"
        >
          <span className="font-mono text-sm text-ink-400">{chapter.question}</span>
          <span>
            <span className="block font-display text-2xl font-semibold text-ink-100 transition-colors group-hover:text-brand-300">
              {chapter.title}
            </span>
            <span className="mt-2 block max-w-2xl leading-relaxed text-ink-300">
              {chapter.story}
            </span>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-300">
              {chapter.tag}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </span>
          <span className="hidden md:block">
            <ChapterArt chapter={chapter.n} />
          </span>
        </Link>
      </Reveal>
    </li>
  );
}

/** Landing-page story section: the chapters as a timeline that fills in as you scroll. */
export function StoryChapters() {
  return (
    <section aria-labelledby="story-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
      <div className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
          The ultimate challenge
        </p>
        <h2
          id="story-heading"
          className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink-50"
        >
          Not a dashboard of AI forms. <em className="font-normal italic">A journey.</em>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-300">
          The challenge: a student who has just finished Class 10 says{" "}
          <q className="italic">
            I don&apos;t know what career to choose, what to study, which skills to learn or how to
            get my first job.
          </q>{" "}
          Here is how CareerOS walks Priya through every step.
        </p>
      </div>
      <div className="story-list relative mt-12">
        <span
          aria-hidden="true"
          className="story-line absolute inset-y-0 left-0 w-0.5 rounded-full bg-brand-500"
        />
        <ol className="space-y-10 border-l-2 border-dashed border-ink-700 pl-8 sm:pl-12">
          {STORY.map((chapter) => (
            <ChapterItem key={chapter.n} chapter={chapter} />
          ))}
        </ol>
      </div>
    </section>
  );
}
