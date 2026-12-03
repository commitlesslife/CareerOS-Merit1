import { StudentProfileSchema } from "./schemas";
import type { DemoPersonaId, StudentProfile } from "./types";

/**
 * Demo students share the profile slot with the real student, so opening a demo
 * must never cost the student their own work. Before a demo loads, the student's
 * profile is set aside under its own key; "Exit demo" puts it back exactly.
 */
export const OWN_PROFILE_KEY = "careeros_merit_own_profile_v1";

const PERSONA_BY_PROFILE_ID: Readonly<Record<string, DemoPersonaId>> = {
  "demo-priya": "priya",
  "demo-arjun": "arjun",
};

/** Which demo persona a profile id belongs to, or null for a real student. */
export function demoPersonaOf(profileId: string): DemoPersonaId | null {
  return PERSONA_BY_PROFILE_ID[profileId] ?? null;
}

/** True for a profile the student filled in themselves and would not want overwritten. */
export function isOwnWork(profile: StudentProfile): boolean {
  if (demoPersonaOf(profile.id)) return false;
  return profile.name.trim() !== "" || profile.interests.length > 0;
}

/** Sets the student's own profile aside before a demo replaces it. */
export function stashOwnProfile(storage: Storage, profile: StudentProfile): void {
  if (isOwnWork(profile)) storage.setItem(OWN_PROFILE_KEY, JSON.stringify(profile));
}

/** Whether a profile is waiting to be restored when the demo ends. */
export function hasStashedProfile(storage: Storage): boolean {
  return storage.getItem(OWN_PROFILE_KEY) !== null;
}

/** Takes the set-aside profile back out of storage, or null if there is none or it is invalid. */
export function takeOwnProfile(storage: Storage): StudentProfile | null {
  const raw = storage.getItem(OWN_PROFILE_KEY);
  storage.removeItem(OWN_PROFILE_KEY);
  if (!raw) return null;
  try {
    const parsed = StudentProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
