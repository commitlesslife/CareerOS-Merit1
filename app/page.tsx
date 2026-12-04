import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AccountButton } from "@/components/account/AccountButton";
import { BrandLogo } from "@/components/BrandLogo";
import { CareerAreasGrid } from "@/components/career-areas/CareerAreasGrid";
import { CareerRibbon } from "@/components/landing/CareerRibbon";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingPillars } from "@/components/landing/LandingPillars";
import { StoryChapters } from "@/components/landing/StoryChapters";
import { AdviceStory } from "@/components/landing/AdviceStory";
import { LandingAgents } from "@/components/landing/LandingAgents";
import { LandingFaq } from "@/components/landing/LandingFaq";
import { LandingStats } from "@/components/landing/LandingStats";
import { LandingShowcase } from "@/components/landing/showcase/LandingShowcase";
import { TourProvider } from "@/components/landing/tour/TourProvider";
import { TourButton } from "@/components/landing/tour/TourTriggers";
import { LinkButton } from "@/components/ui";
import "./landing.css";

function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <Link
          href="/"
          aria-label="CareerOS home"
          className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <BrandLogo size="lg" />
        </Link>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <AccountButton prominent />
          <LinkButton href="/base-camp" variant="ghost" size="sm" className="whitespace-nowrap">
            <span className="sm:hidden">Workspace</span>
            <span className="hidden sm:inline">Open workspace</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </LinkButton>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 bg-marigold-400"
      />
    </header>
  );
}

function ClosingCallToAction() {
  return (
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
  );
}

export default function LandingPage() {
  return (
    <div className="bg-topo paper-grain relative flex min-h-screen flex-col text-ink-100">
      <LandingHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <TourProvider>
          <LandingHero />
          <LandingStats />
          <CareerRibbon />
          <AdviceStory />
          <StoryChapters />
          <LandingShowcase />
          <LandingAgents />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
            <CareerAreasGrid
              headingId="landing-areas"
              title="One Career OS, eight areas"
              intro="Discover, plan, learn, build, find opportunities, present yourself, get selected, and an AI agent that keeps it all connected."
            />
            <div className="mt-8 flex justify-center">
              <TourButton />
            </div>
          </div>
          <LandingPillars />
          <LandingFaq />
          <ClosingCallToAction />
        </TourProvider>
      </main>
      <footer className="border-t border-ink-800 py-6 text-center text-xs text-ink-400">
        Built by Sunil Dehru for PromptWars × InTheLoop · Google Gemini · Google Cloud Run
      </footer>
    </div>
  );
}
