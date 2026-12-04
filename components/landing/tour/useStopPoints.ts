"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Point } from "./tourStops";

/**
 * Centre of an element relative to the top-left of a container, in the container's own
 * (untransformed) pixels. Dividing by the container's on-screen scale keeps the result right
 * while the tour is still growing open.
 */
function centreWithin(node: HTMLElement, container: HTMLElement): Point {
  const outer = container.getBoundingClientRect();
  const box = node.getBoundingClientRect();
  const scale =
    outer.width > 0 && container.offsetWidth > 0 ? outer.width / container.offsetWidth : 1;
  return {
    x: (box.left - outer.left + box.width / 2) / scale,
    y: (box.top - outer.top + box.height / 2) / scale,
  };
}

/**
 * Measures where each stop's star sits inside the trail, so the route can be drawn through
 * them. Re-measures whenever the trail changes size (resizing, fonts loading, rotating).
 */
export function useStopPoints(trailRef: RefObject<HTMLElement | null>) {
  const anchors = useRef<(HTMLElement | null)[]>([]);
  const [points, setPoints] = useState<Point[]>([]);

  useLayoutEffect(() => {
    const trail = trailRef.current;
    if (!trail) return;
    const measure = () => {
      setPoints(anchors.current.flatMap((node) => (node ? [centreWithin(node, trail)] : [])));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(trail);
    return () => observer.disconnect();
  }, [trailRef]);

  const anchorRef = (index: number) => (node: HTMLElement | null) => {
    anchors.current[index] = node;
  };

  return { points, anchorRef };
}
