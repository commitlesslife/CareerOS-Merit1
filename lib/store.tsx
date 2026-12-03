"use client";

import React, { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "./demo";
import { stashOwnProfile, takeOwnProfile } from "./demo-session";
import { StudentProfileSchema } from "./schemas";
import type { AgentEvent, DemoPersonaId, StudentProfile } from "./types";

export const STORAGE_KEY = "careeros_merit_profile_v1";
export const MAX_ACTIVITY_LOG = 200;

/**
 * A change to the profile: the fields to set, or a function of the profile as it is when the
 * change is saved. Use the function form after an `await`, when the rendered profile may be stale.
 */
export type ProfileChange =
  Partial<StudentProfile> | ((current: StudentProfile) => Partial<StudentProfile>);

interface ProfileContextValue {
  profile: StudentProfile;
  hydrated: boolean;
  updateProfile: (change: ProfileChange) => void;
  /** Adds events to the top of the activity feed, together with an optional profile change. */
  recordActivity: (events: AgentEvent | readonly AgentEvent[], change?: ProfileChange) => void;
  setProfile: (next: StudentProfile) => void;
  resetProfile: () => void;
  loadDemo: (personaId: DemoPersonaId) => StudentProfile;
  /** Leaves the demo: restores the student's own profile if one was set aside. Returns whether it did. */
  exitDemo: () => boolean;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

function cloneProfile(p: StudentProfile): StudentProfile {
  return JSON.parse(JSON.stringify(p)) as StudentProfile;
}

function resolveChange(change: ProfileChange, current: StudentProfile): Partial<StudentProfile> {
  return typeof change === "function" ? change(current) : change;
}

function capProfile(p: StudentProfile): StudentProfile {
  if (p.activityLog.length <= MAX_ACTIVITY_LOG) return p;
  return {
    ...p,
    activityLog: p.activityLog.slice(0, MAX_ACTIVITY_LOG),
  };
}

const DEFAULT_SNAPSHOT: StudentProfile = cloneProfile(DEMO_PERSONAS.priya);
const EMPTY_SNAPSHOT: StudentProfile = cloneProfile(EMPTY_PROFILE);
let cachedRaw: string | null | undefined;
let cachedProfile: StudentProfile = DEFAULT_SNAPSHOT;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientSnapshot(): StudentProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedProfile;
    cachedRaw = raw;
    if (raw) {
      const parsed = StudentProfileSchema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        cachedProfile = parsed.data;
        return cachedProfile;
      }
      cachedProfile = EMPTY_SNAPSHOT;
      return cachedProfile;
    }
  } catch {
    cachedProfile = EMPTY_SNAPSHOT;
    return cachedProfile;
  }
  cachedProfile = DEFAULT_SNAPSHOT;
  return cachedProfile;
}

function getServerSnapshot(): StudentProfile {
  return DEFAULT_SNAPSHOT;
}

const emptySubscribe = () => () => {};

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const profile = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const persist = useCallback((next: StudentProfile) => {
    const capped = capProfile(next);
    const raw = JSON.stringify(capped);
    cachedRaw = raw;
    cachedProfile = capped;
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      // Ignore storage quota errors
    }
    notifyListeners();
  }, []);

  const updateProfile = useCallback(
    (change: ProfileChange) => {
      const current = getClientSnapshot();
      persist({ ...current, ...resolveChange(change, current) });
    },
    [persist]
  );

  const recordActivity = useCallback(
    (events: AgentEvent | readonly AgentEvent[], change: ProfileChange = {}) => {
      const current = getClientSnapshot();
      const added = Array.isArray(events) ? events : [events];
      persist({
        ...current,
        ...resolveChange(change, current),
        activityLog: [...added, ...current.activityLog],
      });
    },
    [persist]
  );

  const resetProfile = useCallback(() => {
    persist(cloneProfile(EMPTY_PROFILE));
  }, [persist]);

  const loadDemo = useCallback(
    (personaId: DemoPersonaId) => {
      try {
        stashOwnProfile(window.localStorage, getClientSnapshot());
      } catch {
        // Storage unavailable: nothing to protect
      }
      const seeded = cloneProfile(DEMO_PERSONAS[personaId]);
      persist(seeded);
      return seeded;
    },
    [persist]
  );

  const exitDemo = useCallback(() => {
    let own: StudentProfile | null = null;
    try {
      own = takeOwnProfile(window.localStorage);
    } catch {
      // Storage unavailable: fall back to a fresh profile
    }
    persist(own ?? cloneProfile(EMPTY_PROFILE));
    return own !== null;
  }, [persist]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        hydrated,
        updateProfile,
        recordActivity,
        setProfile: persist,
        resetProfile,
        loadDemo,
        exitDemo,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfile must be used inside a ProfileProvider");
  }
  return ctx;
}
