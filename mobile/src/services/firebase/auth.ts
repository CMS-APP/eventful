import {
  FirebaseAuthTypes,
  createUserWithEmailAndPassword,
  getAuth,
  getIdToken,
  reload,
  signInWithEmailAndPassword,
  signOut
} from "@react-native-firebase/auth";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

import { Platform } from "react-native";

import { setBadgeCountAsync } from "expo-notifications";

import { storeSignOut } from "@/app/init/store";
import i18n from "@/locale/i18n";
import {
  trackAuthSignIn,
  trackAuthSignOut,
  trackAuthSignUp
} from "@/services/analytics/events";
import { removeAllData } from "@/services/local/async";
import { clearCache } from "@/services/local/cache";
import { clearNotifications } from "@/services/pushNotifications";
import { log } from "@/utils/logging";

import { setAnalyticsUserId } from "../analytics/analytics";
import { removeExpoToken } from "./user";

export async function handleSignIn(
  email: string,
  password: string
): Promise<FirebaseAuthTypes.User> {
  const auth = getAuth();
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  trackAuthSignIn();
  return userCredential.user;
}

export async function handleSignOut() {
  const auth = getAuth();

  await clearCache();
  await clearNotifications();
  await removeExpoToken(auth.currentUser?.uid || "");
  await removeAllData();

  if (Platform.OS === "ios") {
    await setBadgeCountAsync(0);
  }

  try {
    await GoogleSignin.signOut();
  } catch (error) {
    log(`Error signing out from Google Sign-In: ${error}`, "error");
  }

  await storeSignOut();

  trackAuthSignOut();
  setAnalyticsUserId(null);
  await signOut(auth);
}

export async function refreshCurrentUser() {
  const user = getAuth().currentUser;
  if (!user) {
    throw new Error("No authenticated user found");
  }
  await reload(user);
  await getIdToken(user, true);
}

export async function handleSignUp(
  email: string,
  password: string
): Promise<FirebaseAuthTypes.User | string> {
  try {
    const auth = getAuth();
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    trackAuthSignUp();
    return userCredential.user;
  } catch (error) {
    if ((error as { code: string }).code === "auth/email-already-in-use") {
      return i18n.t("services.auth.emailInUse");
    }
    throw error;
  }
}
