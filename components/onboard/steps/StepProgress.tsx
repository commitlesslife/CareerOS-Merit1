import { Check } from "lucide-react";
import { ONBOARDING_STEPS } from "@/lib/features/onboarding-steps";

/** Four-segment progress bar: done, current and upcoming steps of onboarding. */
export function StepProgress({ current }: { current: number }) {
  return (
    <nav aria-label="Onboarding progress">
      <p aria-live="polite" className="font-mono text-xs tracking-wide text-marigold-600 uppercase">
        Step {current + 1} of {ONBOARDING_STEPS.length} · {ONBOARDING_STEPS[current]?.label}
      </p>
      <ol className="mt-3 grid grid-cols-4 gap-2">
        {ONBOARDING_STEPS.map((step, i) => (
          <li key={step.id} aria-current={i === current ? "step" : undefined}>
            <span
              className={`block h-1.5 rounded-full ${i <= current ? "bg-brand-500" : "bg-ink-800"}`}
              aria-hidden="true"
            />
            <span
              className={`mt-2 hidden items-center gap-1 text-xs sm:flex ${
                i === current ? "font-semibold text-ink-100" : "text-ink-400"
              }`}
            >
              {i < current ? <Check className="h-3 w-3 text-brand-400" aria-hidden="true" /> : null}
              {step.label}
              {i < current ? <span className="sr-only"> (done)</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
