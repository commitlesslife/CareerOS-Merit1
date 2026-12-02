import { z } from "zod";

/** The public Firebase web config. These values identify the project; Firestore rules protect the data. */
export const FirebaseWebConfigSchema = z.object({
  apiKey: z.string().min(10).max(100),
  authDomain: z.string().min(3).max(200),
  projectId: z.string().min(3).max(100),
  appId: z.string().min(3).max(200),
});

export type FirebaseWebConfig = z.infer<typeof FirebaseWebConfigSchema>;

/** Response of GET /api/firebase-config. */
export type FirebaseConfigResponse =
  { enabled: false } | { enabled: true; config: FirebaseWebConfig };

/**
 * Reads the Firebase web config from server environment variables at request
 * time, so one build works on any host. Sign-in stays off unless all four are set.
 */
export function readFirebaseConfig(
  env: Record<string, string | undefined>
): FirebaseConfigResponse {
  const parsed = FirebaseWebConfigSchema.safeParse({
    apiKey: env.FIREBASE_API_KEY?.trim(),
    authDomain: env.FIREBASE_AUTH_DOMAIN?.trim(),
    projectId: env.FIREBASE_PROJECT_ID?.trim(),
    appId: env.FIREBASE_APP_ID?.trim(),
  });
  return parsed.success ? { enabled: true, config: parsed.data } : { enabled: false };
}
