import Link from "next/link";
import type * as React from "react";
import { buttonClassName, type ButtonSize, type ButtonVariant } from "./Button";

export interface LinkButtonProps extends React.ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** A navigation link styled as a button (avoids invalid <a><button> nesting). */
export function LinkButton({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: LinkButtonProps) {
  return <Link className={buttonClassName(variant, size, className)} {...props} />;
}
