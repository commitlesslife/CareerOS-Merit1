"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { useProfile } from "@/lib/store";
import type { DemoPersonaId } from "@/lib/types";

const DEMO_START_PAGE: Record<DemoPersonaId, string> = {
  priya: "/test-drive",
  arjun: "/agent",
};

export interface DemoStartButtonProps {
  persona: DemoPersonaId;
  /** "button" renders a large outline button; "inline" renders an inline text link style. */
  appearance?: "button" | "inline";
  children: ReactNode;
}

/**
 * Loads a demo student and jumps to the chapter that tells their story best.
 * The only interactive piece of the landing page, so the rest can render on the server.
 */
export function DemoStartButton({
  persona,
  appearance = "button",
  children,
}: DemoStartButtonProps) {
  const router = useRouter();
  const { loadDemo } = useProfile();

  const start = () => {
    loadDemo(persona);
    router.push(DEMO_START_PAGE[persona]);
  };

  if (appearance === "inline") {
    return (
      <button
        type="button"
        onClick={start}
        className="cursor-pointer font-medium text-brand-300 underline decoration-marigold-400 decoration-2 underline-offset-4 hover:text-brand-200"
      >
        {children}
      </button>
    );
  }

  return (
    <Button variant="outline" size="lg" onClick={start}>
      {children}
    </Button>
  );
}
