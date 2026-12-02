"use client";

import { LogIn, LogOut } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { useAccount, type AccountState } from "./AccountProvider";
import { PortfolioSection } from "./PortfolioSection";
import { SyncSection } from "./SyncSection";

function SignedInView({ account }: { account: AccountState }) {
  const { auth } = account;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-200">
          Signed in as <span className="font-semibold">{auth.user?.name}</span>
          {auth.user?.email ? ` (${auth.user.email})` : ""}
        </p>
        <Button variant="ghost" size="sm" onClick={auth.signOut}>
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </Button>
      </div>
      <SyncSection sync={account.sync} />
      <PortfolioSection portfolio={account.portfolio} />
    </div>
  );
}

function SignedOutView({ account }: { account: AccountState }) {
  const busy = account.auth.status === "busy";
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-300">
        Everything already works without an account and stays in this browser. Sign in only if you
        want your journey on every device and a public portfolio link.
      </p>
      <Button onClick={account.auth.signIn} disabled={busy}>
        <LogIn className="h-4 w-4" aria-hidden="true" />
        {busy ? "Signing in…" : "Sign in with Google"}
      </Button>
    </div>
  );
}

function AccountBody({ account }: { account: AccountState }) {
  switch (account.auth.status) {
    case "signedIn":
      return <SignedInView account={account} />;
    case "unavailable":
      return (
        <Alert variant="info">
          Accounts aren&apos;t switched on for this deployment. Everything still works and is saved
          in this browser.
        </Alert>
      );
    case "checking":
      return <p className="text-sm text-ink-400">Checking your account…</p>;
    default:
      return <SignedOutView account={account} />;
  }
}

/** Account page: optional sign-in, cloud sync and the public portfolio. */
export function AccountPanel() {
  const account = useAccount();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your CareerOS account</CardTitle>
        <CardDescription>Optional. Sync your journey and share a public portfolio.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AccountBody account={account} />
        {account.auth.error ? <Alert>{account.auth.error}</Alert> : null}
      </CardContent>
    </Card>
  );
}
