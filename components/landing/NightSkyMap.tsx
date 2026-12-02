import { ChapterStar } from "./night-sky/ChapterStar";
import { ConstellationTrail } from "./night-sky/ConstellationTrail";
import { STOPS, TIMELINE } from "./night-sky/constellation";
import { ShootingStar } from "./night-sky/ShootingStar";
import { FallingStars, TwinklingStars } from "./night-sky/SkyBackdrop";
import {
  FaintConstellation,
  MilkyWay,
  NorthStarGlow,
  SkyDefs,
  YouAreHere,
} from "./night-sky/SkyDecor";

/**
 * Hero illustration: a night-sky constellation of the five chapters. A
 * shooting star travels star to star, lighting each one and drawing the
 * constellation line behind it, until it reaches the North Star.
 * Motion is decorative and hidden for reduced-motion users.
 */
export function NightSkyMap() {
  return (
    <figure className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(ellipse_at_70%_20%,#24315a_0%,#141a33_45%,#0a0e1f_100%)] shadow-[0_30px_60px_-30px_rgba(10,14,31,0.7)] ring-1 ring-white/10">
      <FallingStars />
      <TwinklingStars />

      <svg
        viewBox="0 0 520 460"
        className="relative h-auto w-full"
        role="img"
        aria-labelledby="sky-title"
      >
        <title id="sky-title">
          A constellation of five stars — who am I, test-drive careers, choose a future, prove your
          skills — leading to a bright North Star labelled get selected.
        </title>
        <SkyDefs />
        <MilkyWay />
        <FaintConstellation />
        <ConstellationTrail />
        <NorthStarGlow />
        {STOPS.map((stop, i) => (
          <ChapterStar
            key={stop.n}
            stop={stop}
            arrive={TIMELINE.arrivals[i]}
            isNorth={i === STOPS.length - 1}
          />
        ))}
        <ShootingStar />
        <YouAreHere />
      </svg>
    </figure>
  );
}
