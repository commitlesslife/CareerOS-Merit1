import { Compass } from "lucide-react";
import { LinkButton } from "@/components/ui/LinkButton";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-paper text-ink-100 flex items-center justify-center p-6"
    >
      <div className="max-w-md w-full rounded-2xl border border-ink-800 bg-surface p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-500/30 bg-brand-500/10 text-brand-300">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-ink-50">Route not found</h1>
        <p className="text-sm text-ink-300">
          This CareerOS destination does not exist. Let&apos;s get you back on track.
        </p>
        <LinkButton href="/">Return Home</LinkButton>
      </div>
    </main>
  );
}
