"use client";

import Link from "next/link";
import { Cloud, LogIn } from "lucide-react";
import { Button } from "@/components/ui";
import { useOptionalAccount } from "./AccountProvider";

interface SignInButtonProps {
  busy: boolean;
  prominent: boolean;
  onSignIn: () => void;
}

/** Opens the Google sign-in popup; says so while it is waiting. */
function SignInButton({ busy, prominent, onSignIn }: SignInButtonProps) {
  return (
    <Button
      variant={prominent ? "outline" : "ghost"}
      size="sm"
      onClick={onSignIn}
      disabled={busy}
      className="whitespace-nowrap"
    >
      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
      {busy ? "Signing in…" : "Sign in"}
    </Button>
  );
}

/** The signed-in student's first name, linking to their account page. */
function AccountLink({ name }: { name?: string }) {
  return (
    <Link
      href="/account"
      className="inline-flex items-center gap-1.5 rounded-full border border-ink-700 px-3 py-1 text-xs font-medium text-ink-200 hover:border-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
    >
      <Cloud className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
      {name?.split(" ")[0] ?? "Account"}
      <span className="sr-only">: account and cloud sync</span>
    </Link>
  );
}

/**
 * Entry point to the optional account: "Sign in" for guests, or the signed-in student's
 * account link. Renders nothing when accounts are switched off. `prominent` gives the
 * sign-in button an outline, for places like the landing header where it stands alone.
 */
export function AccountButton({ prominent = false }: { prominent?: boolean }) {
  const auth = useOptionalAccount()?.auth;
  switch (auth?.status) {
    case "signedOut":
    case "busy":
      return (
        <SignInButton busy={auth.status === "busy"} prominent={prominent} onSignIn={auth.signIn} />
      );
    case "signedIn":
      return <AccountLink name={auth.user?.name} />;
    default:
      return null;
  }
}
