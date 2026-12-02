"use client";

import { useEffect } from "react";
import { DemoPersonaIdSchema } from "@/lib/schemas";
import { useProfile } from "@/lib/store";

/**
 * Enables shareable demo links such as `/agent?demo=arjun`: loads the demo
 * student once, then removes the parameter so a refresh keeps the student's
 * own progress.
 */
export function DemoLinkLoader() {
  const { hydrated, loadDemo } = useProfile();

  useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);
    const persona = DemoPersonaIdSchema.safeParse(url.searchParams.get("demo"));
    if (!persona.success) return;
    loadDemo(persona.data);
    url.searchParams.delete("demo");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [hydrated, loadDemo]);

  return null;
}
