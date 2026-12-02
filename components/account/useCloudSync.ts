"use client";

import { useCallback, useEffect, useState } from "react";
import { loadCloudProfile, saveCloudProfile, type CloudProfile } from "@/lib/firebase/cloud";
import { loadFirebase } from "@/lib/firebase/services";
import { useProfile } from "@/lib/store";
import type { AccountUser } from "./useAuthSession";

const AUTOSAVE_DELAY_MS = 2500;

/**
 * "pending" until we know whether the cloud already has a journey. If it does,
 * the student chooses (restore or keep this device) before any autosave runs,
 * so signing in can never silently overwrite their saved progress.
 */
type SyncState = "idle" | "pending" | "choose" | "syncing";

/** Looks for an existing cloud journey right after sign-in. */
function useCloudLookup(user: AccountUser | null, onResult: (cloud: CloudProfile | null) => void) {
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void loadFirebase()
      .then((services) => (services ? loadCloudProfile(services, user.uid) : null))
      .then((cloud) => {
        if (!cancelled) onResult(cloud);
      })
      .catch(() => {
        if (!cancelled) onResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user, onResult]);
}

/** Keeps the signed-in student's journey saved to their private cloud document. */
export function useCloudSync(user: AccountUser | null) {
  const { profile, hydrated, setProfile } = useProfile();
  const [state, setState] = useState<SyncState>("idle");
  const [cloud, setCloud] = useState<CloudProfile | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [lookedUpFor, setLookedUpFor] = useState<string | null>(null);

  if (user && lookedUpFor !== user.uid) {
    setLookedUpFor(user.uid);
    setState("pending");
  }

  const onLookup = useCallback((found: CloudProfile | null) => {
    setCloud(found);
    setState(found ? "choose" : "syncing");
  }, []);
  useCloudLookup(user, onLookup);

  useEffect(() => {
    if (!user || !hydrated || state !== "syncing") return;
    const timer = window.setTimeout(() => {
      void loadFirebase().then(async (services) => {
        if (services) setSavedAt(await saveCloudProfile(services, user.uid, profile));
      });
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [user, hydrated, state, profile]);

  return {
    state: user ? state : "idle",
    cloudSavedAt: cloud?.savedAt ?? null,
    savedAt,
    restore: () => {
      if (cloud) setProfile(cloud.profile);
      setState("syncing");
    },
    keepThisDevice: () => setState("syncing"),
  };
}
