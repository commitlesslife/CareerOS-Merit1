"use client";

import { useEffect, useState } from "react";
import { signInWithGoogle, signOutOfFirebase } from "@/lib/firebase/cloud";
import { fetchFirebaseConfig, loadFirebase, type FirebaseServices } from "@/lib/firebase/services";

/** Remembers that this browser signed in before, so only returning users load Firebase on startup. */
const SIGNED_IN_FLAG = "careeros_cloud_signed_in";

export type AuthStatus = "checking" | "unavailable" | "signedOut" | "busy" | "signedIn";

export interface AccountUser {
  uid: string;
  name: string;
  email: string;
}

function toAccountUser(user: { uid: string; displayName: string | null; email: string | null }) {
  return { uid: user.uid, name: user.displayName ?? "Student", email: user.email ?? "" };
}

/** Restores a previous session (if any) and watches Firebase auth for changes. */
function useSessionWatcher(
  setUser: (u: AccountUser | null) => void,
  setStatus: (s: AuthStatus) => void
) {
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    const start = async () => {
      const config = await fetchFirebaseConfig();
      if (cancelled) return;
      if (!config.enabled) return setStatus("unavailable");
      if (!window.localStorage.getItem(SIGNED_IN_FLAG)) return setStatus("signedOut");
      const services = await loadFirebase();
      if (!services || cancelled) return;
      const { onAuthStateChanged } = await import("firebase/auth");
      unsubscribe = onAuthStateChanged(services.auth, (u) => {
        setUser(u ? toAccountUser(u) : null);
        setStatus(u ? "signedIn" : "signedOut");
      });
    };
    void start();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [setUser, setStatus]);
}

/** Google sign-in state for the optional CareerOS account. Guests are never affected. */
export function useAuthSession() {
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [user, setUser] = useState<AccountUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  useSessionWatcher(setUser, setStatus);

  const withServices = async (action: (s: FirebaseServices) => Promise<void>) => {
    setError(null);
    setStatus("busy");
    try {
      const services = await loadFirebase();
      if (!services) return setStatus("unavailable");
      await action(services);
    } catch {
      setError("Sign-in didn't complete. Please try again.");
      setStatus(user ? "signedIn" : "signedOut");
    }
  };

  const signIn = () =>
    withServices(async (services) => {
      const signedIn = await signInWithGoogle(services);
      window.localStorage.setItem(SIGNED_IN_FLAG, "1");
      setUser(toAccountUser(signedIn));
      setStatus("signedIn");
    });

  const signOut = () =>
    withServices(async (services) => {
      await signOutOfFirebase(services);
      window.localStorage.removeItem(SIGNED_IN_FLAG);
      setUser(null);
      setStatus("signedOut");
    });

  return { status, user, error, signIn, signOut };
}
