import {
  type AuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  deleteUser,
  getAdditionalUserInfo,
  signInWithPopup,
  signOut
} from "firebase/auth";

import { FIREBASE_AUTH } from "@/services/firebase/firebase";

export function googleProvider() {
  return new GoogleAuthProvider();
}

export function appleProvider() {
  const provider = new OAuthProvider("apple.com");
  provider.addScope("email");
  provider.addScope("name");
  return provider;
}

export async function signInWithExistingAccount(provider: AuthProvider) {
  const result = await signInWithPopup(FIREBASE_AUTH, provider);
  if (!getAdditionalUserInfo(result)?.isNewUser) return true;

  await deleteUser(result.user);
  await signOut(FIREBASE_AUTH);
  return false;
}
