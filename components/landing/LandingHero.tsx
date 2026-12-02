import { ArrowRight } from "lucide-react";
import { DemoStartButton } from "@/components/landing/DemoStartButton";
import { HeroCollage } from "@/components/landing/HeroCollage";
import { LinkButton } from "@/components/ui";

/** Landing-page hero: headline, pitch, start and demo-persona buttons, and the photo collage. */
export function LandingHero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-14 pb-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
      <div className="animate-lift">
        <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
          A career GPS for Indian students
        </p>
        <h1 className="mt-4 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-ink-50 sm:text-6xl">
          From <em className="font-normal text-brand-400 italic">confusion</em>
          <br />
          to <em className="font-normal text-brand-400 italic">clarity</em>, one chapter at a time.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
          <span className="text-ink-100">
            &ldquo;I don&apos;t know what to study, what to build, or how to get my first
            job.&rdquo;
          </span>{" "}
          CareerOS turns that into a route — with a team of AI agents that test-drive careers with
          you, verify your skills and keep you on track. You make every decision.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <LinkButton href="/onboard" size="lg">
            Start my journey
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
          <DemoStartButton persona="priya">Follow Priya&apos;s story</DemoStartButton>
        </div>
        <p className="mt-4 text-sm text-ink-400">
          Or jump to{" "}
          <DemoStartButton persona="arjun" appearance="inline">
            Arjun, a 3rd-year B.Tech student
          </DemoStartButton>{" "}
          · No sign-up · Your data stays in your browser
        </p>
      </div>
      <HeroCollage />
    </section>
  );
}
