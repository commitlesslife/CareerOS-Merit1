"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

export interface LocalTimeProps {
  iso: string;
  format: (date: Date) => string;
}

/**
 * A date or time in the reader's own locale and timezone. The server cannot know
 * either, so the text is filled in after hydration and the server renders it empty,
 * which keeps the two renders identical.
 */
export function LocalTime({ iso, format }: LocalTimeProps) {
  const inBrowser = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  );
  const date = new Date(iso);
  const text = inBrowser && !Number.isNaN(date.getTime()) ? format(date) : "";
  return <time dateTime={iso}>{text}</time>;
}
