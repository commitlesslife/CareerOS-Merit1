"use client";

import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { careerArea } from "@/lib/career-areas";
import {
  BASE_CAMP,
  CHAPTERS,
  chapterIndex,
  chapterNumber,
  isFocusedFlow,
  type Chapter,
} from "@/lib/journey";
import { AccountButton } from "./account/AccountButton";
import { BrandLogo } from "./BrandLogo";
import { DemoBanner } from "./shell/DemoBanner";
import { MobileNav } from "./shell/MobileNav";
import { NextChapter } from "./shell/NextChapter";
import { PersonaSwitcher } from "./shell/PersonaSwitcher";
import { RouteRail } from "./shell/RouteRail";

/** Home link with the CareerOS brand. */
function Logo() {
  return (
    <Link
      href="/"
      aria-label="CareerOS home"
      className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
    >
      <BrandLogo />
    </Link>
  );
}

/** Sticky top bar: logo on mobile, chapter counter on desktop, demo persona switcher. */
function TopBar({ index, chapter }: { index: number; chapter?: Chapter }) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <div className="lg:hidden">
          <Logo />
        </div>
        <p className="hidden truncate font-mono text-xs text-ink-400 lg:block">
          {chapter ? `Chapter ${chapterNumber(index)} of ${CHAPTERS.length}` : "CareerOS"}
        </p>
        <div className="flex items-center gap-2">
          <AccountButton />
          <PersonaSwitcher />
        </div>
      </div>
    </header>
  );
}

interface PageHeadingProps {
  index: number;
  chapter?: Chapter;
  title: string;
  description?: string;
}

/** Chapter eyebrow (with the Career OS area it serves), page title and optional description. */
function PageHeading({ index, chapter, title, description }: PageHeadingProps) {
  const area = chapter ? careerArea(chapter.area) : undefined;
  return (
    <div className="animate-rise mb-8 max-w-3xl">
      {chapter ? (
        <p className="font-mono text-xs tracking-wide text-marigold-600 uppercase">
          Chapter {chapterNumber(index)} ·{" "}
          {area ? `Area ${area.id} · ${area.title}` : chapter.question}
        </p>
      ) : null}
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink-50 sm:text-4xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-ink-300">{description}</p>
      ) : null}
    </div>
  );
}

export interface AppShellProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** Setup frame: just the brand, a way out and the form, so nothing competes with the questions. */
function FocusedShell({ title, description, children }: AppShellProps) {
  return (
    <div className="bg-topo flex min-h-screen flex-col text-ink-100">
      <header className="border-b border-ink-800 bg-paper/85">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Logo />
          <Link
            href={BASE_CAMP.href}
            className="rounded-lg px-2 py-1 text-sm text-ink-300 hover:text-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            Save and exit
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-16 focus:outline-none sm:px-8 sm:pt-10"
      >
        <PageHeading index={-1} title={title} description={description} />
        {children}
      </main>
    </div>
  );
}

/** App frame: route rail, chapter header, content and next-chapter handoff. */
export function AppShell({ title, description, children }: AppShellProps) {
  const pathname = usePathname();
  const index = chapterIndex(pathname);
  const chapter = index >= 0 ? CHAPTERS[index] : undefined;
  if (isFocusedFlow(pathname)) {
    return (
      <FocusedShell title={title} description={description}>
        {children}
      </FocusedShell>
    );
  }

  return (
    <div className="bg-topo flex min-h-screen flex-col text-ink-100 lg:flex-row">
      <aside className="hidden border-r border-ink-800 bg-paper/90 backdrop-blur-sm lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex h-16 items-center border-b border-ink-800 px-6">
          <Logo />
        </div>
        <RouteRail pathname={pathname} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0 lg:pl-72">
        <DemoBanner />
        <TopBar index={index} chapter={chapter} />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-28 focus:outline-none sm:px-8 sm:pt-10"
        >
          <PageHeading index={index} chapter={chapter} title={title} description={description} />
          {children}
          <NextChapter index={index} />
        </main>
      </div>

      <MobileNav pathname={pathname} />
    </div>
  );
}
