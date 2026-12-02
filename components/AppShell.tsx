"use client";

import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Check,
  Compass,
  GitBranch,
  Map as MapIcon,
  ShieldCheck,
  Target,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { CHAPTERS, chapterIndex, chapterNumber, journeyPercent } from "@/lib/journey";
import { useProfile } from "@/lib/store";
import type { DemoPersonaId } from "@/lib/types";
import { LinkButton } from "./ui/LinkButton";

const CHAPTER_ICONS: Record<string, LucideIcon> = {
  "/onboard": UserCheck,
  "/test-drive": Compass,
  "/futures": GitBranch,
  "/roadmap": MapIcon,
  "/proof": ShieldCheck,
  "/gap": Target,
  "/agent": Bot,
};

/** Brand mark: a marigold route pin. */
function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="CareerOS home">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <path
          d="M16 3c-5 0-9 3.9-9 8.8C7 18.5 16 29 16 29s9-10.5 9-17.2C25 6.9 21 3 16 3z"
          className="fill-brand-500"
        />
        <circle cx="16" cy="12" r="3.6" className="fill-marigold-400" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-ink-100">
        CareerOS
      </span>
    </Link>
  );
}

function PersonaSwitcher() {
  const { profile, loadDemo } = useProfile();
  const active: DemoPersonaId | null =
    profile.id === "demo-priya" ? "priya" : profile.id === "demo-arjun" ? "arjun" : null;
  const personas: { id: DemoPersonaId; label: string }[] = [
    { id: "priya", label: "Priya · Class 10" },
    { id: "arjun", label: "Arjun · B.Tech" },
  ];
  return (
    <div className="flex shrink-0 items-center gap-2" role="group" aria-label="Demo student">
      <span className="hidden text-xs text-ink-400 md:inline">Demo student</span>
      <div className="inline-flex rounded-full border border-ink-800 bg-surface p-0.5">
        {personas.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={active === p.id}
            onClick={() => loadDemo(p.id)}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
              active === p.id ? "bg-ink-100 text-ink-950" : "text-ink-300 hover:text-ink-50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Sidebar journey: a dotted route with one stop per chapter. */
function RouteRail({ pathname }: { pathname: string }) {
  const { profile, hydrated } = useProfile();
  const percent = journeyPercent(profile);
  return (
    <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-4 py-6">
      <p className="px-2 text-[11px] font-semibold tracking-[0.18em] text-ink-400 uppercase">
        Your route
      </p>
      <ol className="relative mt-4 before:absolute before:top-5 before:bottom-5 before:left-[1.45rem] before:border-l-2 before:border-dotted before:border-ink-600">
        {CHAPTERS.map((chapter, i) => {
          const active = pathname === chapter.href;
          const complete = hydrated && chapter.isComplete(profile);
          const Icon = CHAPTER_ICONS[chapter.href];
          return (
            <li key={chapter.href} className="relative">
              <Link
                href={chapter.href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                  active ? "bg-surface shadow-sm" : "hover:bg-surface/70"
                }`}
              >
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                    complete
                      ? "border-marigold-500 bg-marigold-400 text-ink-100"
                      : active
                        ? "border-brand-500 bg-surface text-brand-400"
                        : "border-ink-700 bg-paper text-ink-500"
                  }`}
                >
                  {complete ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[10px] text-ink-400">
                    {chapterNumber(i)} · {chapter.question}
                  </span>
                  <span
                    className={`block truncate text-sm font-medium ${active ? "text-ink-50" : "text-ink-200"}`}
                  >
                    {chapter.label}
                  </span>
                </span>
                {complete ? <span className="sr-only">(completed)</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 rounded-2xl border border-ink-800 bg-surface p-4">
        <p className="truncate text-sm font-medium text-ink-100">
          {hydrated ? profile.name || "New explorer" : "…"}
        </p>
        <p className="truncate text-xs text-ink-400">
          {profile.city ? `${profile.city}, ${profile.state}` : "Location not set"}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-300">
          <span>Journey</span>
          <span className="font-mono">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Journey progress"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-800"
        >
          <div className="h-full rounded-full bg-marigold-400" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </nav>
  );
}

/** "Next chapter" footer so every page hands the story to the next one. */
function NextChapter({ index }: { index: number }) {
  if (index < 0) return null;
  const next = CHAPTERS[index + 1];
  if (!next) {
    return (
      <p className="mt-12 border-t border-ink-800 pt-6 text-center text-sm text-ink-400">
        That&apos;s the whole route — your agents keep it moving every week.
      </p>
    );
  }
  return (
    <aside
      aria-label="Next chapter"
      className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ink-800 pt-6 sm:flex-row sm:items-center"
    >
      <div>
        <p className="font-mono text-xs text-ink-400">Next · Chapter {chapterNumber(index + 1)}</p>
        <p className="font-display text-xl text-ink-100">{next.question}</p>
      </div>
      <LinkButton href={next.href} variant="secondary">
        {next.label}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </LinkButton>
    </aside>
  );
}

export interface AppShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** App frame: route rail, chapter header, content and next-chapter handoff. */
export function AppShell({ title, description, children }: AppShellProps) {
  const pathname = usePathname();
  const index = chapterIndex(pathname);
  const chapter = index >= 0 ? CHAPTERS[index] : undefined;

  return (
    <div className="bg-topo flex min-h-screen flex-col text-ink-100 lg:flex-row">
      <aside className="hidden border-r border-ink-800 bg-paper/90 backdrop-blur-sm lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex h-16 items-center border-b border-ink-800 px-6">
          <Logo />
        </div>
        <RouteRail pathname={pathname} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0 lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-ink-800 bg-paper/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="lg:hidden">
              <Logo />
            </div>
            <p className="hidden truncate font-mono text-xs text-ink-400 lg:block">
              {chapter ? `Chapter ${chapterNumber(index)} of ${CHAPTERS.length}` : "CareerOS"}
            </p>
            <PersonaSwitcher />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 focus:outline-none sm:px-8 sm:py-10"
        >
          <div className="animate-rise mb-8 max-w-3xl">
            {chapter ? (
              <p className="font-mono text-xs tracking-wide text-marigold-600 uppercase">
                Chapter {chapterNumber(index)} · {chapter.question}
              </p>
            ) : null}
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink-50 sm:text-4xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 text-base leading-relaxed text-ink-300">{description}</p>
            ) : null}
          </div>
          {children}
          <NextChapter index={index} />
        </main>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-800 bg-paper/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-7 gap-0.5 px-1 py-1.5">
          {CHAPTERS.map((item) => {
            const active = pathname === item.href;
            const Icon = CHAPTER_ICONS[item.href];
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-medium transition-colors ${
                  active ? "bg-brand-900 text-brand-300" : "text-ink-400 hover:text-ink-100"
                }`}
              >
                <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
                <span className="max-w-full truncate px-0.5">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
