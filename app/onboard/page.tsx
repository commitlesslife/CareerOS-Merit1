"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { OnboardingForm } from "@/components/onboard/OnboardingForm";
import { ResumeImport } from "@/components/onboard/ResumeImport";
import { Button } from "@/components/ui";
import { makeEvent } from "@/lib/client/activity";
import { EDUCATION_LABELS } from "@/lib/features/profile-brief";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { useProfile } from "@/lib/store";

export default function OnboardPage() {
  const router = useRouter();
  const { profile, hydrated, updateProfile, resetProfile } = useProfile();

  const initial: OnboardingInput = {
    name: profile.name,
    age: profile.age,
    educationLevel: profile.educationLevel,
    branch: profile.branch,
    college: profile.college,
    city: profile.city,
    state: profile.state,
    language: profile.language,
    interests: profile.interests,
    strengths: profile.strengths,
    favouriteSubjects: profile.favouriteSubjects,
    goals: profile.goals,
    githubUsername: profile.githubUsername,
  };

  const save = (value: OnboardingInput) => {
    updateProfile({
      ...value,
      activityLog: [
        makeEvent(
          "Explorer",
          "Profile updated",
          `${value.name} · ${EDUCATION_LABELS[value.educationLevel]} · interests: ${value.interests.join(", ")}.`
        ),
        ...profile.activityLog,
      ],
    });
    router.push("/test-drive");
  };

  return (
    <AppShell
      title="Your profile"
      description="Four quick steps about you. Every agent uses this to personalise your journey."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-300">
          No account needed — your profile stays private in this browser. You can switch to a demo
          student from the top bar at any time.
        </p>
        <Button variant="ghost" size="sm" onClick={resetProfile}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Start fresh
        </Button>
      </div>
      {/* Remount when the stored profile changes (hydration, persona switch, reset). */}
      <OnboardingForm
        key={`${profile.id}-${hydrated}-${profile.name}`}
        initial={initial}
        onSubmit={save}
        renderHelper={(prefill) => <ResumeImport onPrefill={prefill} />}
      />
    </AppShell>
  );
}
