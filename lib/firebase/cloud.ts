import type { User } from "firebase/auth";
import { StudentProfileSchema } from "@/lib/schemas";
import type { StudentProfile } from "@/lib/types";
import { PortfolioSchema, type Portfolio } from "./portfolio";
import type { FirebaseServices } from "./services";

const PROFILES = "profiles";
const PORTFOLIOS = "portfolios";

/** A profile saved to the cloud, with when it was saved. */
export interface CloudProfile {
  profile: StudentProfile;
  savedAt: string;
}

/** Firestore rejects `undefined`; a JSON round trip drops it and any non-plain values. */
function toPlainData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Opens the Google sign-in popup. */
export async function signInWithGoogle({ auth }: FirebaseServices): Promise<User> {
  const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
  const result = await signInWithPopup(auth, new GoogleAuthProvider());
  return result.user;
}

export async function signOutOfFirebase({ auth }: FirebaseServices): Promise<void> {
  const { signOut } = await import("firebase/auth");
  await signOut(auth);
}

/** Saves the whole profile to the signed-in user's private document. */
export async function saveCloudProfile(
  { db }: FirebaseServices,
  uid: string,
  profile: StudentProfile
): Promise<string> {
  const { doc, setDoc } = await import("firebase/firestore");
  const savedAt = new Date().toISOString();
  await setDoc(doc(db, PROFILES, uid), { profile: toPlainData(profile), savedAt });
  return savedAt;
}

/** Loads the user's saved profile; null when none exists or it no longer validates. */
export async function loadCloudProfile(
  { db }: FirebaseServices,
  uid: string
): Promise<CloudProfile | null> {
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await getDoc(doc(db, PROFILES, uid));
  if (!snap.exists()) return null;
  const parsed = StudentProfileSchema.safeParse(snap.get("profile"));
  const savedAt = String(snap.get("savedAt") ?? "");
  return parsed.success ? { profile: parsed.data, savedAt } : null;
}

/** Publishes (or refreshes) the public portfolio. Its id is the owner's uid. */
export async function publishPortfolio({ db }: FirebaseServices, portfolio: Portfolio) {
  const { doc, setDoc } = await import("firebase/firestore");
  await setDoc(doc(db, PORTFOLIOS, portfolio.owner), toPlainData(portfolio));
}

export async function unpublishPortfolio({ db }: FirebaseServices, uid: string) {
  const { deleteDoc, doc } = await import("firebase/firestore");
  await deleteDoc(doc(db, PORTFOLIOS, uid));
}

/** Reads a public portfolio; null when missing or malformed. */
export async function fetchPortfolio(
  { db }: FirebaseServices,
  id: string
): Promise<Portfolio | null> {
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await getDoc(doc(db, PORTFOLIOS, id));
  if (!snap.exists()) return null;
  const parsed = PortfolioSchema.safeParse(snap.data());
  return parsed.success ? parsed.data : null;
}
