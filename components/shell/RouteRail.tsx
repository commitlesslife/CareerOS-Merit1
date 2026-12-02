"use client";

import Link from "next/link";
import { Check, Tent } from "lucide-react";
import { BASE_CAMP, CHAPTERS, chapterNumber, journeyPercent, type Chapter } from "@/lib/journey";
import { useProfile } from "@/lib/store";
import { CHAPTER_ICONS } from "./chapterIcons";

/** Classes for a stop's marker: completed beats current, which beats upcoming. */
export function stopMarkerClass(complete: boolean, active: boolean): string {
  if (complete) return "border-marigold-500 bg-marigold-400 text-ink-100";
  if (active) return "border-brand-500 bg-surface text-brand-400";
  return "border-ink-700 bg-paper text-ink-500";
}

interface RouteStopProps {
  chapter: Chapter;
  index: number;
  active: boolean;
  complete: boolean;
}

/** One chapter on the rail: marker, number, question and label. */
function RouteStop({ chapter, index, active, complete }: RouteStopProps) {
  const Icon = CHAPTER_ICONS[chapter.href];
  return (
    <li className="relative">
      <Link
        href={chapter.href}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
          active ? "bg-surface shadow-sm" : "hover:bg-surface/70"
        }`}
      >
        <span
          className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${stopMarkerClass(complete, active)}`}
        >
          {complete ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
        <span className="min-w-0">
          <span className="block font-mono text-[10px] text-ink-400">
            {chapterNumber(index)} · {chapter.question}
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
}

/** Student name, location and overall journey progress. */
function JourneyCard() {
  const { profile, hydrated } = useProfile();
  const percent = journeyPercent(profile);
  return (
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
  );
}

/** Link to the Base Camp dashboard, above the route. */
function BaseCampLink({ active }: { active: boolean }) {
  return (
    <Link
      href={BASE_CAMP.href}
      aria-current={active ? "page" : undefined}
      className={`mb-6 flex items-center gap-3 rounded-2xl px-2 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
        active ? "bg-surface text-ink-50 shadow-sm" : "text-ink-200 hover:bg-surface/70"
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-brand-500/60 text-brand-400">
        <Tent className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      {BASE_CAMP.label}
    </Link>
  );
}

/** Sidebar journey: Base Camp, then a dotted route with one stop per chapter. */
export function RouteRail({ pathname }: { pathname: string }) {
  const { profile, hydrated } = useProfile();
  return (
    <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-4 py-6">
      <BaseCampLink active={pathname === BASE_CAMP.href} />
      <p className="px-2 text-[11px] font-semibold tracking-[0.18em] text-ink-400 uppercase">
        Your route
      </p>
      <ol className="relative mt-4 before:absolute before:top-5 before:bottom-5 before:left-[1.45rem] before:border-l-2 before:border-dotted before:border-ink-600">
        {CHAPTERS.map((chapter, i) => (
          <RouteStop
            key={chapter.href}
            chapter={chapter}
            index={i}
            active={pathname === chapter.href}
            complete={hydrated && chapter.isComplete(profile)}
          />
        ))}
      </ol>
      <JourneyCard />
    </nav>
  );
}
