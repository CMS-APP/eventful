import { BACKEND_URL } from "@/lib/backendUrl";

export interface AdminUserResult {
  uid: string;
  name: string | null;
  username: string | null;
  email: string | null;
}

export async function searchAdminUsers(
  idToken: string,
  query: string,
  signal?: AbortSignal
): Promise<AdminUserResult[]> {
  const res = await fetch(
    `${BACKEND_URL}/admin/users/search?q=${encodeURIComponent(query)}`,
    { headers: { Authorization: `Bearer ${idToken}` }, signal }
  );

  if (!res.ok) {
    throw new Error(`User search failed (${res.status})`);
  }

  const data = await res.json();
  return Array.isArray(data.users) ? data.users : [];
}

export interface AdminUserSubscription {
  status: string | null;
  givesAccess: boolean;
  willRenew: boolean;
  store: string | null;
  environment: string | null;
  product: string | null;
  period: string | null;
  startedAt: string | null;
  periodEndsAt: string | null;
}

export interface AdminUserEvent {
  id: string;
  name: string;
  date: string | null;
  responses: number;
  going: number;
}

export interface AdminUserDetail {
  uid: string;
  name: string | null;
  username: string | null;
  email: string | null;
  emailVerified: boolean;
  disabled: boolean;
  providers: string[];
  createdAt: string | null;
  lastSignInAt: string | null;
  device: {
    platform: string | null;
    appVersion: string | null;
    language: string | null;
    locale: string | null;
    deviceModel: string | null;
    osVersion: string | null;
    lastLaunchedAt: string | null;
  } | null;
  minimumVersions: { ios: string | null; android: string | null };
  subscription: AdminUserSubscription | null;
  subscriptionUnavailable: boolean;
  stats: { events: number; photos: number; feedback: number };
  events: AdminUserEvent[];
}

export async function getAdminUserDetail(
  idToken: string,
  uid: string,
  signal?: AbortSignal
): Promise<AdminUserDetail> {
  const res = await fetch(
    `${BACKEND_URL}/admin/users/detail?uid=${encodeURIComponent(uid)}`,
    { headers: { Authorization: `Bearer ${idToken}` }, signal }
  );

  if (!res.ok) {
    throw new Error(`Failed to load user (${res.status})`);
  }

  return res.json();
}
