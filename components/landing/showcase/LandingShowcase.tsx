import { Reveal } from "../Reveal";
import { ProductPeek } from "./ProductPeek";
import { TelegramTeaser } from "./TelegramTeaser";

/** "See it working": real screens from the app, and the Assistant bot on Telegram. */
export function LandingShowcase() {
  return (
    <section aria-labelledby="showcase-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
      <Reveal className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
          See it working
        </p>
        <h2
          id="showcase-heading"
          className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink-50"
        >
          Real screens, <em className="font-normal italic">real answers.</em>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-300">
          The screens come from the live app with a demo student, and the chat shows what the
          CareerOS Assistant bot replies on Telegram.
        </p>
      </Reveal>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_19rem]">
        <ProductPeek />
        <TelegramTeaser />
      </div>
    </section>
  );
}
