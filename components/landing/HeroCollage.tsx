import { Send, ShieldCheck } from "lucide-react";
import { NightSkyMap } from "./NightSkyMap";
import { TiltCard } from "./TiltCard";
import { NorthStarTrigger } from "./tour/TourTriggers";

/**
 * Field-notebook collage around the route map: a test-drive ticket, a
 * verification stamp, a Telugu note for parents and a Telegram ping.
 * Purely decorative — the same information is in the page text.
 */
export function HeroCollage() {
  return (
    <div className="relative mx-auto w-full max-w-xl pt-10 pb-12">
      <div className="sm:w-[84%]">
        <TiltCard>
          <NightSkyMap />
          <NorthStarTrigger />
        </TiltCard>
      </div>

      <div aria-hidden="true" className="pointer-events-none hidden select-none sm:block">
        {/* Ticket stub */}
        <div
          className="animate-pop absolute top-0 -left-2 [animation-delay:0.4s]"
          style={{ rotate: "-7deg" }}
        >
          <div className="animate-float flex overflow-hidden rounded-lg border border-ink-700 bg-surface shadow-lg">
            <div className="border-r-2 border-dashed border-ink-700 bg-marigold-400 px-2 py-3 font-mono text-[10px] tracking-widest text-ink-100 [writing-mode:vertical-rl]">
              ADMIT ONE
            </div>
            <div className="px-3 py-2">
              <p className="font-mono text-[10px] text-ink-400">TEST DRIVE · 3 MIN</p>
              <p className="font-display text-base font-semibold text-ink-100">ER Doctor</p>
              <p className="text-[11px] text-ink-300">Night shift · Hyderabad</p>
            </div>
          </div>
        </div>

        {/* Verified stamp */}
        <div
          className="animate-pop absolute top-[40%] right-0 [animation-delay:1.1s]"
          style={{ rotate: "14deg" }}
        >
          <div className="animate-float-slow flex h-28 w-28 flex-col items-center justify-center rounded-full border-[3px] border-brand-400 text-brand-400 opacity-90 outline-2 outline-offset-4 outline-brand-400 outline-dashed">
            <ShieldCheck className="h-5 w-5" />
            <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.2em]">VERIFIED</span>
            <span className="font-display text-sm font-semibold">React</span>
            <span className="font-mono text-[9px]">viva 85/100</span>
          </div>
        </div>

        {/* Note for parents, taped on */}
        <div
          className="animate-pop absolute right-0 bottom-0 [animation-delay:1.6s]"
          style={{ rotate: "4deg" }}
        >
          <div className="animate-float relative w-52 rounded-sm bg-[#fffaf0] px-4 pt-5 pb-3 shadow-lg [background-image:repeating-linear-gradient(transparent,transparent_21px,#eadfca_22px)]">
            <span className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 bg-marigold-300/70" />
            <p className="font-display text-lg leading-[22px] text-ink-200 italic">
              అమ్మా, నాన్న — ఇది చదవండి
            </p>
            <p className="mt-1 font-mono text-[10px] leading-[22px] text-ink-400">
              PARENT BRIEF · తెలుగు · హిందీ · EN
            </p>
          </div>
        </div>

        {/* Telegram ping */}
        <div className="animate-pop absolute top-0 right-0 [animation-delay:2.2s]">
          <div className="animate-float-slow flex max-w-56 items-start gap-2 rounded-2xl rounded-tr-sm bg-ink-100 px-3 py-2 text-ink-950 shadow-xl">
            <Send className="mt-0.5 h-3.5 w-3.5 shrink-0 text-marigold-300" />
            <p className="text-[11px] leading-snug">
              <span className="font-semibold text-marigold-300">Scout</span> · Smart India Hackathon
              is a 94% match. Approve?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
