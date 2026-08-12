// @ts-ignore
import serviceAccountKey from "../../../marin-holy-hill-270969aef97c.json";

export interface GoogleCredentials {
  clientEmail: string;
  privateKeyPem: string;
}

let cached: GoogleCredentials | null = null;

export function getGoogleCredentials(): GoogleCredentials {
  if (cached) return cached;

  const envEmail = import.meta.env.GOOGLE_SA_CLIENT_EMAIL as string | undefined;
  const envKeyB64 = import.meta.env.GOOGLE_SA_PRIVATE_KEY_B64 as string | undefined;
  if (envEmail && envKeyB64) {
    cached = { clientEmail: envEmail, privateKeyPem: atob(envKeyB64) };
    return cached;
  }

  const key = serviceAccountKey as { client_email?: string; private_key?: string };
  if (!key.client_email || !key.private_key) {
    throw new Error("Google service-account credentials are unavailable.");
  }
  cached = { clientEmail: key.client_email, privateKeyPem: key.private_key };
  return cached;
}
