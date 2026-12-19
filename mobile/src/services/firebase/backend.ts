import { FirebaseAuthTypes, getIdToken } from "@react-native-firebase/auth";

import Constants from "expo-constants";

import { FIREBASE_AUTH, getAppCheckToken } from "@/app/init/firebase";
import { appLanguage } from "@/locale/i18n";

const DEV_HOST = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";

export const BASE_URL = __DEV__
  ? `http://${DEV_HOST}:5050`
  : "https://api.eventfulapp.com";

export async function checkBackendConnection(timeoutMs = 5000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(BASE_URL, { method: "GET", signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

const ENDPOINTS = {
  sendVerificationEmail: `${BASE_URL}/sendVerificationEmail`,
  forgotPassword: `${BASE_URL}/forgotPassword`,
  userSearch: `${BASE_URL}/searchUsers`,
  locationSearch: `${BASE_URL}/locationSearch`,
  eventGuestList: `${BASE_URL}/eventGuestList`,
  isAdmin: `${BASE_URL}/isAdmin`,
  sendInvite: `${BASE_URL}/sendInvite`,
  respondToInvite: `${BASE_URL}/respondToInvite`,
  setUsername: `${BASE_URL}/setUsername`
};

async function post(
  endpoint: string,
  body?: Record<string, unknown>,
  {
    throwOnError = true,
    authenticated = false
  }: { throwOnError?: boolean; authenticated?: boolean } = {}
) {
  const [appCheckToken, idToken] = await Promise.all([
    getAppCheckToken(),
    authenticated ? getIdToken(FIREBASE_AUTH.currentUser!) : undefined
  ]);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Firebase-AppCheck": appCheckToken,
      ...(idToken && { Authorization: `Bearer ${idToken}` })
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (throwOnError && !response.ok) {
    throw new Error(`FirebaseBackend: Request failed (${response.status})`);
  }

  return response;
}

async function get(endpoint: string, params: Record<string, string> = {}) {
  const [appCheckToken, idToken] = await Promise.all([
    getAppCheckToken(),
    getIdToken(FIREBASE_AUTH.currentUser!)
  ]);
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${endpoint}?${query}`, {
    method: "GET",
    headers: {
      "X-Firebase-AppCheck": appCheckToken,
      Authorization: `Bearer ${idToken}`
    }
  });

  if (!response.ok) {
    throw new Error(`FirebaseBackend: Request failed (${response.status})`);
  }

  return response;
}

export async function sendVerificationEmail(user: FirebaseAuthTypes.User) {
  return await post(
    ENDPOINTS.sendVerificationEmail,
    { email: user.email, language: appLanguage },
    { throwOnError: false }
  );
}

export async function forgotPassword(email: string) {
  return await post(
    ENDPOINTS.forgotPassword,
    { email, language: appLanguage },
    { throwOnError: false }
  );
}

export async function userSearch(
  searchInput: string,
  _user: FirebaseAuthTypes.User
) {
  const response = await post(ENDPOINTS.userSearch, { q: searchInput });
  const { hits } = await response.json();
  return hits;
}

export type EventGuestResponse = "accept" | "maybe" | "decline";

export interface PlaceSuggestion {
  placeId: string | null;
  text: string | null;
  mainText: string | null;
  secondaryText: string | null;
}

export interface PlaceAddressComponent {
  longText: string | null;
  shortText: string | null;
  types: string[];
}

export interface PlaceDetailsResult {
  formattedAddress: string | null;
  addressComponents: PlaceAddressComponent[];
}

export interface EventGuest {
  uid?: string;
  name: string;
  response: EventGuestResponse;
}

export async function searchPlaces(
  input: string,
  sessionToken: string,
  _user: FirebaseAuthTypes.User
): Promise<PlaceSuggestion[]> {
  const response = await post(ENDPOINTS.locationSearch, {
    action: "autocomplete",
    input,
    sessionToken
  });
  const { suggestions } = await response.json();
  return suggestions;
}

export async function getPlaceDetails(
  placeId: string,
  sessionToken: string,
  _user: FirebaseAuthTypes.User
): Promise<PlaceDetailsResult> {
  const response = await post(ENDPOINTS.locationSearch, {
    action: "details",
    placeId,
    sessionToken
  });
  return await response.json();
}

export async function getEventGuestList(
  eventId: string
): Promise<EventGuest[]> {
  const response = await get(ENDPOINTS.eventGuestList, { eventId });
  const { guests } = await response.json();
  return guests;
}

export async function sendInviteRequest(body: {
  eventId: string;
  recipientId: string;
}): Promise<{ inviteId: string; created: boolean }> {
  const response = await post(ENDPOINTS.sendInvite, body, {
    authenticated: true
  });
  return await response.json();
}

export async function respondToInviteRequest(body: {
  inviteId: string;
  response?: string;
  dietary?: string;
}) {
  return await post(ENDPOINTS.respondToInvite, body, { authenticated: true });
}

export async function isUserAdmin(): Promise<boolean> {
  const response = await get(ENDPOINTS.isAdmin);
  const { isAdmin } = await response.json();
  return isAdmin;
}

export async function setUsernameRequest(username: string) {
  const response = await post(
    ENDPOINTS.setUsername,
    { username },
    { authenticated: true, throwOnError: false }
  );
  if (response.status === 409) {
    return false;
  }
  if (!response.ok) {
    throw new Error(`FirebaseBackend: Request failed (${response.status})`);
  }
  return true;
}
