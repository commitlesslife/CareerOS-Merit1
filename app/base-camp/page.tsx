import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { BaseCamp } from "@/components/base-camp/BaseCamp";

/** Home dashboard for returning students. */
export default function BaseCampPage() {
  return (
    <AppShell
      title="Base Camp"
      description="Where you are, what to do next, and what needs you today."
    >
      <ErrorBoundary>
        <BaseCamp />
      </ErrorBoundary>
    </AppShell>
  );
}
