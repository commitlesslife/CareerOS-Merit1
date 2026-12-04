import { ChevronDown } from "lucide-react";

interface Faq {
  q: string;
  a: string;
}

/** Honest answers to what students and parents ask first. */
const FAQS: Faq[] = [
  {
    q: "Is CareerOS free? Do I need to sign up?",
    a: "It is free and needs no sign-up. Start your journey, or explore as Priya (just finished Class 10) or Arjun (a 3rd-year B.Tech student) first.",
  },
  {
    q: "Where does my information go?",
    a: "Your profile is saved in your own browser. When you use an AI feature, the part of your profile that question needs is sent to Google Gemini to write the answer. Signing in with Google is optional: it syncs your journey across devices and lets you publish a portfolio if you choose.",
  },
  {
    q: "Who makes the decisions, me or the AI?",
    a: "You do. The agents only propose: a new route, an opportunity, this week's plan. Nothing changes until you approve it, and CareerOS never applies anywhere on your behalf.",
  },
  {
    q: "My parents don't read English. Can they follow along?",
    a: "Yes. Parallel Futures writes a one-page brief for parents in English, Hindi or Telugu, and it can read the brief aloud.",
  },
  {
    q: "Are the hackathons and scholarships real?",
    a: "They come from a curated catalog of Indian programmes with official links, and you can also search live with Google. Dates change every year, so always confirm on the official site.",
  },
  {
    q: "Can the AI be wrong?",
    a: "Yes, so CareerOS checks it. Scores, matches, dates and verified skills are worked out by our own code, not the model, and every AI answer is validated before you see it.",
  },
];

/** A short FAQ built on native <details>, so it works with a keyboard and without JavaScript. */
export function LandingFaq() {
  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
      <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
        Students and parents ask
      </p>
      <h2
        id="faq-heading"
        className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink-50"
      >
        Questions, <em className="font-normal italic">answered honestly.</em>
      </h2>
      <div className="mt-8 divide-y divide-ink-800 rounded-3xl border border-ink-800 bg-surface/80">
        {FAQS.map((faq) => (
          <details key={faq.q} className="group px-5 py-1 open:pb-4">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl font-medium text-ink-100 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              {faq.q}
              <ChevronDown
                className="h-5 w-5 shrink-0 text-brand-400 transition-transform duration-(--duration-base) group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-300">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
