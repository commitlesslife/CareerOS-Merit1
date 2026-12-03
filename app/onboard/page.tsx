"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { OnboardingForm } from "@/components/onboard/OnboardingForm";
import { ResumeImport } from "@/components/onboard/ResumeImport";
import { Button } from "@/components/ui";
import { makeEvent } from "@/lib/client/activity";
import { EMPTY_PROFILE } from "@/lib/demo";
import { demoPersonaOf } from "@/lib/demo-session";
import { EDUCATION_LABELS } from "@/lib/features/profile-brief";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { useProfile } from "@/lib/store";

export default function OnboardPage() {
  const router = useRouter();
  const { profile, hydrated, setProfile, resetProfile } = useProfile();
  // A demo student is never edited into a real one: setup starts blank and saves a new profile.
  const base = demoPersonaOf(profile.id) ? EMPTY_PROFILE : profile;

  const initial: OnboardingInput = {
    name: base.name,
    age: base.age,
    educationLevel: base.educationLevel,
    branch: base.branch,
    college: base.college,
    city: base.city,
    state: base.state,
    language: base.language,
    interests: base.interests,
    strengths: base.strengths,
    favouriteSubjects: base.favouriteSubjects,
    goals: base.goals,
    githubUsername: base.githubUsername,
  };

  const save = (value: OnboardingInput) => {
    setProfile({
      ...base,
      ...value,
      activityLog: [
        makeEvent(
          "Explorer",
          "Profile updated",
          `${value.name} · ${EDUCATION_LABELS[value.educationLevel]} · interests: ${value.interests.join(", ")}.`
        ),
        ...base.activityLog,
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
          No account needed: your answers stay private on this device. Just looking?{" "}
          <Link
            href="/base-camp?demo=priya"
            className="text-brand-300 underline underline-offset-2"
          >
            Explore a demo student
          </Link>
          .
        </p>
        <Button variant="ghost" size="sm" onClick={resetProfile}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Start fresh
        </Button>
      </div>
      {/* Remount when the stored profile changes (hydration, persona switch, reset). */}
      <OnboardingForm
        key={`${base.id}-${hydrated}-${base.name}`}
        initial={initial}
        onSubmit={save}
        renderHelper={(prefill) => <ResumeImport onPrefill={prefill} />}
      />
    </AppShell>
  );
}
