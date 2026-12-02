import { Languages, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";

interface Pillar {
  icon: LucideIcon;
  title: string;
  body: string;
}

const PILLARS: Pillar[] = [
  {
    icon: Sparkles,
    title: "A team, not a chatbot",
    body: "Explorer, Planner, Scout, Verifier and Advocate run a weekly cycle — reroute your plan, find opportunities, write your week, ping you on Telegram.",
  },
  {
    icon: ShieldCheck,
    title: "You stay in control",
    body: "Agents only propose. Every roadmap change and application waits for your approval. Facts come from a curated Indian knowledge base, links from official sources.",
  },
  {
    icon: Languages,
    title: "Speaks your family's language",
    body: "Voice input and read-aloud in English, हिन्दी and తెలుగు — for students and the parents who help them decide.",
  },
];

/** Three-column strip with the product's core promises: agent team, control, languages. */
export function LandingPillars() {
  return (
    <section className="border-y border-ink-800 bg-surface/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-8 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, body }) => (
          <div key={title}>
            <Icon className="h-5 w-5 text-marigold-500" aria-hidden="true" />
            <h3 className="mt-3 font-display text-xl font-semibold text-ink-100">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
