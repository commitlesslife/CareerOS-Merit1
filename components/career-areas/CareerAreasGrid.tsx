import Link from "next/link";
import { CAREER_AREAS, type CareerArea } from "@/lib/career-areas";

/** One area: its number, the student's question, what CareerOS does and where to go. */
function AreaTile({ area }: { area: CareerArea }) {
  return (
    <li className="flex flex-col rounded-2xl border border-ink-800 bg-surface/80 p-4 transition-transform duration-(--duration-fast) ease-standard hover:-translate-y-0.5">
      <p className="font-mono text-xs text-marigold-600">{String(area.id).padStart(2, "0")}</p>
      <h3 className="mt-1 font-display text-lg leading-snug text-ink-50">{area.title}</h3>
      <p className="text-sm text-ink-400 italic">{area.question}</p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-300">{area.summary}</p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Open ${area.title}`}>
        {area.links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Link
              href={link.href}
              className="inline-flex min-h-9 items-center rounded-full border border-ink-700 px-3 text-xs font-medium text-brand-300 hover:border-brand-400 hover:text-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

interface CareerAreasGridProps {
  /** Heading level text; the grid is labelled by it. */
  title: string;
  intro?: string;
  headingId: string;
}

/** The eight areas of the Career OS, each linked to the screens that cover it. */
export function CareerAreasGrid({ title, intro, headingId }: CareerAreasGridProps) {
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-2xl text-ink-50">
        {title}
      </h2>
      {intro ? <p className="mt-1 max-w-2xl text-sm text-ink-300">{intro}</p> : null}
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CAREER_AREAS.map((area) => (
          <AreaTile key={area.id} area={area} />
        ))}
      </ol>
    </section>
  );
}
