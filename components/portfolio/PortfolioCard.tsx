import { BadgeCheck, MapPin } from "lucide-react";
import type { Portfolio } from "@/lib/firebase/portfolio";

function SkillList({
  title,
  skills,
  verified,
}: {
  title: string;
  skills: string[];
  verified: boolean;
}) {
  if (skills.length === 0) return null;
  return (
    <div>
      <h3 className="text-xs font-semibold tracking-widest text-ink-400 uppercase">{title}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {skills.map((s) => (
          <li
            key={s}
            className="inline-flex items-center gap-1 rounded-full border border-ink-700 px-3 py-1 text-sm text-ink-200"
          >
            {verified ? (
              <BadgeCheck className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
            ) : null}
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A student's public portfolio: who they are, what they've proven and what they've built. */
export function PortfolioCard({ portfolio }: { portfolio: Portfolio }) {
  return (
    <article className="space-y-6 rounded-3xl border border-ink-800 bg-surface p-8">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-semibold text-ink-50">{portfolio.name}</h1>
        {portfolio.headline ? <p className="text-lg text-ink-200">{portfolio.headline}</p> : null}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-400">
          {portfolio.location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {portfolio.location}
            </span>
          ) : null}
          {portfolio.education ? <span>{portfolio.education}</span> : null}
        </p>
      </header>
      {portfolio.goal ? (
        <p className="text-sm text-ink-300">
          Working towards: <span className="font-medium text-ink-100">{portfolio.goal}</span>
        </p>
      ) : null}
      <SkillList title="Verified skills" skills={portfolio.verifiedSkills} verified />
      <SkillList title="Learning" skills={portfolio.learningSkills} verified={false} />
      {portfolio.projects.map((p) => (
        <section key={p.title} aria-label={p.title} className="space-y-1">
          <h2 className="text-base font-semibold text-ink-100">{p.title}</h2>
          <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink-300">
            {p.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
      ))}
      <footer className="border-t border-ink-800 pt-4 text-xs text-ink-400">
        Verified skills were proven with a CareerOS code audit and spoken viva.
      </footer>
    </article>
  );
}
