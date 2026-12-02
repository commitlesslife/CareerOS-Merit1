"use client";

import { useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { useApiAction } from "@/lib/client/useApiAction";
import { collectEvidence, formatEducation, splitSkills } from "@/lib/features/identity/evidence";
import type { IdentityRequest, IdentityResponse } from "@/lib/features/identity/schemas";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { suggestTargetRole } from "@/lib/features/target-role";
import { useProfile } from "@/lib/store";

/** State and actions for the Resume Studio: draft the identity kit and keep it on the profile. */
export function useIdentityKit() {
  const { profile, updateProfile } = useProfile();
  const api = useApiAction<IdentityRequest, IdentityResponse>("/api/identity");
  const [roleInput, setRoleInput] = useState<string | null>(null);
  const targetRole = roleInput ?? suggestTargetRole(profile);

  const generate = async () => {
    const res = await api.run({
      student: toProfileBrief(profile),
      targetRole,
      ...splitSkills(profile),
      evidence: collectEvidence(profile),
      education: formatEducation(profile),
    });
    if (!res) return;
    updateProfile({
      identityKit: res.kit,
      activityLog: [
        makeEvent("Advocate", "Drafted resume and LinkedIn copy", `Aimed at ${targetRole}.`),
        ...profile.activityLog,
      ],
    });
  };

  return {
    kit: profile.identityKit,
    studentName: profile.name || "Student",
    location: [profile.city, profile.state].filter(Boolean).join(", "),
    targetRole,
    setTargetRole: setRoleInput,
    generate,
    loading: api.loading,
    error: api.error,
  };
}

export type IdentityStudioState = ReturnType<typeof useIdentityKit>;
