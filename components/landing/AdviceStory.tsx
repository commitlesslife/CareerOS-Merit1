import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui";

interface Advice {
  who: string;
  text: string;
  /** Position in the scene, as percentages of its width and height. */
  x: number;
  y: number;
  tilt: number;
}

const ADVICE: Advice[] = [
  { who: "Uncle", text: "Take MPC. Engineering is safe.", x: 4, y: 6, tilt: -4 },
  { who: "Mom", text: "BiPC! Become a doctor.", x: 62, y: 2, tilt: 3 },
  { who: "Friends", text: "Just pick what we pick.", x: 36, y: 20, tilt: -2 },
  { who: "Dad", text: "Coding is the future, beta.", x: 66, y: 38, tilt: 2 },
  { who: "Aunty", text: "Your cousin is doing CA…", x: 2, y: 44, tilt: 4 },
  { who: "Neighbour", text: "Arts? What will people say?", x: 58, y: 70, tilt: -3 },
  { who: "Coaching ad", text: "100% selection guaranteed!", x: 8, y: 78, tilt: 2 },
];

function AdviceBubble({ advice, index }: { advice: Advice; index: number }) {
  const style = {
    "--i": index,
    left: `${advice.x}%`,
    top: `${advice.y}%`,
    rotate: `${advice.tilt}deg`,
  } as CSSProperties;
  return (
    <div className="advice-bubble absolute max-w-[46%]" style={style}>
      <p className="font-mono text-[10px] tracking-[0.16em] text-marigold-300 uppercase sm:text-xs">
        {advice.who}
      </p>
      <p className="mt-1 rounded-2xl rounded-bl-md bg-ink-950 px-3 py-2 text-sm font-medium text-ink-50 shadow-xl sm:px-4 sm:text-base">
        {advice.text}
      </p>
    </div>
  );
}

/** One clear route through the noise, ending at the North Star. */
function ClearRoute() {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <path
        className="advice-route-line"
        pathLength={1}
        d="M20 290 C 120 250, 90 170, 190 160 S 300 90, 372 26"
        fill="none"
        stroke="#f6c463"
        strokeWidth="2.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}

/**
 * The problem as a scroll story: everyone has advice for a student after Class 10, the noise
 * falls away, and one route remains, chosen by the student. Pure CSS (app/landing.css);
 * without scroll-driven animation it is a single still scene.
 */
export function AdviceStory() {
  return (
    <section aria-labelledby="advice-heading" className="advice-scene relative">
      <div className="advice-stage overflow-hidden bg-[radial-gradient(ellipse_at_70%_15%,#24315a_0%,#141a33_50%,#0a0e1f_100%)] text-ink-950">
        <div className="mx-auto flex h-full max-w-6xl flex-col px-4 py-14 sm:px-8">
          <div className="advice-question max-w-2xl">
            <p className="font-mono text-xs tracking-[0.2em] text-marigold-300 uppercase">
              After Class 10
            </p>
            <h2
              id="advice-heading"
              className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl"
            >
              Everyone has advice.{" "}
              <em className="font-normal italic">Nobody asks what you want.</em>
            </h2>
          </div>
          <div aria-hidden="true" className="relative mt-8 min-h-[22rem] flex-1">
            {ADVICE.map((advice, i) => (
              <AdviceBubble key={advice.who} advice={advice} index={i} />
            ))}
            <ClearRoute />
          </div>
          <div className="advice-answer mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-xl font-display text-2xl leading-snug text-ink-950 sm:text-3xl">
              CareerOS starts with <em className="text-marigold-300">you</em>: what you enjoy, how
              you decide and what you can prove. Then it draws one route.
            </p>
            <LinkButton href="/onboard" size="lg" className="shrink-0">
              Start with me
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
