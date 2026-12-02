import type { Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";
import type { FirebaseConfigResponse, FirebaseWebConfig } from "./config";

export interface FirebaseServices {
  auth: Auth;
  db: Firestore;
}

let configPromise: Promise<FirebaseConfigResponse> | null = null;
let servicesPromise: Promise<FirebaseServices> | null = null;

const DISABLED: FirebaseConfigResponse = { enabled: false };

async function requestConfig(): Promise<FirebaseConfigResponse> {
  try {
    const res = await fetch("/api/firebase-config");
    return res.ok ? ((await res.json()) as FirebaseConfigResponse) : DISABLED;
  } catch {
    return DISABLED;
  }
}

/** Fetches the public config once per page load. */
export function fetchFirebaseConfig(): Promise<FirebaseConfigResponse> {
  configPromise ??= requestConfig();
  return configPromise;
}

async function initialise(config: FirebaseWebConfig): Promise<FirebaseServices> {
  // Loaded on demand: guests and demo visitors never download the Firebase SDK.
  const [{ initializeApp, getApps }, { getAuth }, { getFirestore }] = await Promise.all([
    import("firebase/app"),
    import("firebase/auth"),
    import("firebase/firestore"),
  ]);
  const app = getApps()[0] ?? initializeApp(config);
  return { auth: getAuth(app), db: getFirestore(app) };
}

/** Lazily initialises Firebase, or resolves to null when sign-in is not configured. */
export async function loadFirebase(): Promise<FirebaseServices | null> {
  const response = await fetchFirebaseConfig();
  if (!response.enabled) return null;
  servicesPromise ??= initialise(response.config);
  return servicesPromise;
}
