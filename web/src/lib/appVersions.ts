import { BACKEND_URL } from "@/lib/backendUrl";

export interface AppVersions {
  ios: string | null;
  android: string | null;
}

export const VERSION_PATTERN = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;

export async function getAppVersions(idToken: string): Promise<AppVersions> {
  const res = await fetch(`${BACKEND_URL}/admin/app-versions`, {
    headers: { Authorization: `Bearer ${idToken}` }
  });

  if (!res.ok) {
    throw new Error(`Failed to load app versions (${res.status})`);
  }

  return res.json();
}

export async function setAppVersions(
  idToken: string,
  versions: Partial<AppVersions>
): Promise<AppVersions> {
  const res = await fetch(`${BACKEND_URL}/admin/app-versions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(versions)
  });

  if (!res.ok) {
    throw new Error((await res.text()) || `Failed to save (${res.status})`);
  }

  return res.json();
}
