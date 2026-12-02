"use client";

import Link from "next/link";
import { Cloud, LogIn } from "lucide-react";
import { Button } from "@/components/ui";
import { useOptionalAccount } from "./AccountProvider";

/** Top-bar entry point: "Sign in" for guests, or the signed-in student's account link. */
export function AccountButton() {
  const auth = useOptionalAccount()?.auth;
  switch (auth?.status) {
    case "signedOut":
    case "busy":
      return (
        <Button variant="ghost" size="sm" onClick={auth.signIn} disabled={auth.status === "busy"}>
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          {auth.status === "busy" ? "Signing in…" : "Sign in"}
        </Button>
      );
    case "signedIn":
      return (
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 rounded-full border border-ink-700 px-3 py-1 text-xs font-medium text-ink-200 hover:border-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          <Cloud className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
          {auth?.user?.name.split(" ")[0] ?? "Account"}
          <span className="sr-only">: account and cloud sync</span>
        </Link>
      );
    default:
      return null;
  }
}
