import type { ReactNode } from "react";

export interface RevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Rises content in as it scrolls into view. Pure CSS (see app/landing.css): without
 * scroll-driven animation support, or with reduced motion, the content is simply shown.
 */
export function Reveal({ children, className = "" }: RevealProps) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
