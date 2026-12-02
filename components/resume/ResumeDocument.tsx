import { BadgeCheck } from "lucide-react";
import type { IdentityKit } from "@/lib/features/identity/records";

export interface ResumeDocumentProps {
  kit: IdentityKit;
  name: string;
  location: string;
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="border-b border-ink-800 pb-1 text-xs font-semibold tracking-widest text-ink-400 uppercase print:border-black print:text-black">
        {title}
      </h3>
      {children}
    </section>
  );
}

function SkillLine({ kit }: { kit: IdentityKit }) {
  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {kit.verifiedSkills.map((s) => (
        <li key={s} className="inline-flex items-center gap-1 font-medium text-ink-100">
          <BadgeCheck className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
          {s}
          <span className="sr-only"> (verified)</span>
        </li>
      ))}
      {kit.learningSkills.map((s) => (
        <li key={s} className="text-ink-300">
          {s}
        </li>
      ))}
    </ul>
  );
}

/** A one-page, print-ready resume. Verified skills carry a check mark. */
export function ResumeDocument({ kit, name, location }: ResumeDocumentProps) {
  return (
    <article
      aria-label={`Resume for ${name}`}
      className="space-y-5 rounded-2xl border border-ink-700 bg-surface p-6 print:border-0 print:p-0 print:text-black"
    >
      <header className="space-y-1">
        <h2 className="font-display text-2xl font-semibold text-ink-50 print:text-black">{name}</h2>
        <p className="text-sm text-ink-300 print:text-black">{kit.headline}</p>
        {location ? <p className="text-xs text-ink-400">{location}</p> : null}
      </header>
      <ResumeSection title="Summary">
        <p className="text-sm leading-relaxed text-ink-200 print:text-black">{kit.summary}</p>
      </ResumeSection>
      <ResumeSection title="Skills">
        <SkillLine kit={kit} />
      </ResumeSection>
      {kit.projects.length > 0 ? (
        <ResumeSection title="Projects">
          {kit.projects.map((p) => (
            <div key={p.title} className="space-y-1">
              <h4 className="text-sm font-semibold text-ink-100 print:text-black">{p.title}</h4>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink-300 print:text-black">
                {p.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </ResumeSection>
      ) : null}
      <ResumeSection title="Education">
        <p className="text-sm text-ink-200 print:text-black">{kit.education}</p>
      </ResumeSection>
    </article>
  );
}
