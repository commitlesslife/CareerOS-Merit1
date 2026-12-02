import { AccountPanel } from "@/components/account/AccountPanel";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";

/** Account settings: optional sign-in, cloud sync and the public portfolio. */
export default function AccountPage() {
  return (
    <AppShell
      title="Account"
      description="Keep your journey on every device and share a portfolio of what you've proven."
    >
      <ErrorBoundary>
        <AccountPanel />
      </ErrorBoundary>
    </AppShell>
  );
}
