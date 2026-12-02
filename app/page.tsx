"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Languages, ShieldCheck, Sparkles } from "lucide-react";
import { CareerRibbon } from "@/components/landing/CareerRibbon";
import { ChapterArt } from "@/components/landing/ChapterArt";
import { HeroCollage } from "@/components/landing/HeroCollage";
import { Reveal } from "@/components/landing/Reveal";
import { Button, LinkButton } from "@/components/ui";
import { useProfile } from "@/lib/store";
import type { DemoPersonaId } from "@/lib/types";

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
];

export default function LandingPage() {
  const router = useRouter();
  const { loadDemo } = useProfile();

  const startDemo = (persona: DemoPersonaId) => {
    loadDemo(persona);
    router.push(persona === "priya" ? "/test-drive" : "/agent");
  };

  return (
    <div className="bg-topo paper-grain relative flex min-h-screen flex-col text-ink-100">
      <header className="border-b border-ink-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="CareerOS home">
            <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
              <path
                d="M16 3c-5 0-9 3.9-9 8.8C7 18.5 16 29 16 29s9-10.5 9-17.2C25 6.9 21 3 16 3z"
                className="fill-brand-500"
              />
              <circle cx="16" cy="12" r="3.6" className="fill-marigold-400" />
            </svg>
            <span className="font-display text-xl font-semibold tracking-tight">CareerOS</span>
          </Link>
          <LinkButton href="/agent" variant="ghost" size="sm">
            Open workspace
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </LinkButton>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-14 pb-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
          <div className="animate-rise">
            <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
              A career GPS for Indian students
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-ink-50 sm:text-6xl">
              From <em className="font-normal text-brand-400 italic">confusion</em>
              <br />
              to <em className="font-normal text-brand-400 italic">clarity</em>, one chapter at a
              time.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
              <span className="text-ink-100">
                &ldquo;I don&apos;t know what to study, what to build, or how to get my first
                job.&rdquo;
              </span>{" "}
              CareerOS turns that into a route — with a team of AI agents that test-drive careers
              with you, verify your skills and keep you on track. You make every decision.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton href="/onboard" size="lg">
                Start my journey
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <Button variant="outline" size="lg" onClick={() => startDemo("priya")}>
                Follow Priya&apos;s story
              </Button>
            </div>
            <p className="mt-4 text-sm text-ink-400">
              Or jump to{" "}
              <button
                type="button"
                onClick={() => startDemo("arjun")}
                className="cursor-pointer font-medium text-brand-300 underline decoration-marigold-400 decoration-2 underline-offset-4 hover:text-brand-200"
              >
                Arjun, a 3rd-year B.Tech student
              </button>{" "}
              · No sign-up · Your data stays in your browser
            </p>
          </div>
          <HeroCollage />
        </section>

        <CareerRibbon />

        <section aria-labelledby="story-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
              The story
            </p>
            <h2
              id="story-heading"
              className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink-50"
            >
              Not a dashboard of AI forms. <em className="font-normal italic">A journey.</em>
            </h2>
          </div>
          <ol className="relative mt-12 space-y-10 border-l-2 border-dashed border-ink-700 pl-8 sm:pl-12">
            {STORY.map((chapter) => (
              <li key={chapter.n} className="relative">
                <Reveal>
                  <span
                    aria-hidden="true"
                    className="absolute top-1 -left-[2.65rem] flex h-8 w-8 items-center justify-center rounded-full border-2 border-brand-500 bg-surface font-mono text-xs text-brand-400 sm:-left-[3.65rem]"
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
            ))}
          </ol>
        </section>

        <section className="border-y border-ink-800 bg-surface/70">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-8 md:grid-cols-3">
            <div>
              <Sparkles className="h-5 w-5 text-marigold-500" aria-hidden="true" />
              <h3 className="mt-3 font-display text-xl font-semibold text-ink-100">
                A team, not a chatbot
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-300">
                Explorer, Planner, Scout, Verifier and Advocate run a weekly cycle — reroute your
                plan, find opportunities, write your week, ping you on Telegram.
              </p>
            </div>
            <div>
              <ShieldCheck className="h-5 w-5 text-marigold-500" aria-hidden="true" />
              <h3 className="mt-3 font-display text-xl font-semibold text-ink-100">
                You stay in control
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-300">
                Agents only propose. Every roadmap change and application waits for your approval.
                Facts come from a curated Indian knowledge base, links from official sources.
              </p>
            </div>
            <div>
              <Languages className="h-5 w-5 text-marigold-500" aria-hidden="true" />
              <h3 className="mt-3 font-display text-xl font-semibold text-ink-100">
                Speaks your family&apos;s language
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-300">
                Voice input and read-aloud in English, हिन्दी and తెలుగు — for students and the
                parents who help them decide.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-8">
          <h2 className="font-display text-4xl font-semibold tracking-tight text-ink-50">
            Chapter one starts with <em className="font-normal italic">you</em>.
          </h2>
          <div className="mt-8 flex justify-center">
            <LinkButton href="/onboard" size="lg">
              Start my journey
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-800 py-6 text-center text-xs text-ink-400">
        Built by Sunil Dehru for PromptWars × InTheLoop · Google Gemini · Google Cloud Run
      </footer>
    </div>
  );
}
