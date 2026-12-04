"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const MAX_TILT_DEG = 7;

/**
 * Tilts its content slightly towards a mouse pointer, like a card held in the hand.
 * Touch and pen are ignored, and reduced motion turns the effect off (app/landing.css).
 */
export function TiltCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || event.pointerType !== "mouse") return;
    const box = node.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width - 0.5;
    const dy = (event.clientY - box.top) / box.height - 0.5;
    node.style.setProperty("--tilt-x", `${(-dy * MAX_TILT_DEG).toFixed(2)}deg`);
    node.style.setProperty("--tilt-y", `${(dx * MAX_TILT_DEG).toFixed(2)}deg`);
  };

  const reset = () => {
    ref.current?.style.removeProperty("--tilt-x");
    ref.current?.style.removeProperty("--tilt-y");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      className="tilt-card relative"
    >
      {children}
    </div>
  );
}
