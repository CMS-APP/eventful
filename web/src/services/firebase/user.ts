import {
  User,
  deleteUser,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { BACKEND_URL } from "@/lib/backendUrl";
import { FIREBASE_AUTH, FIRESTORE_DB } from "@/services/firebase/firebase";

export async function getUserData(user: User) {
  try {
    console.log("getUserData: Getting user data for user: " + user.uid);
    const userDoc = doc(FIRESTORE_DB, "user", user.uid);
    const userSnap = await getDoc(userDoc);
    return userSnap?.data() ?? null;
  } catch (error) {
    console.error("Error getting user data:", error);
    return null;
  }
}

export async function deleteUserAccount(user: User, password: string) {
  try {
    await signInWithEmailAndPassword(FIREBASE_AUTH, user.email ?? "", password);
    await deleteUser(user);
  } catch (error) {
    throw new Error("Error deleting user data: " + error);
  }
}

export async function signOutUser() {
  try {
    await signOut(FIREBASE_AUTH);
  } catch (error) {
    throw new Error("Error signing out user account: " + error);
  }
}

export async function checkAdmin(user: User) {
  const res = await fetch(`${BACKEND_URL}/isAdmin`, {
    headers: { Authorization: `Bearer ${await user.getIdToken()}` }
  });
  if (!res.ok) {
    return false;
  }
  const { isAdmin } = (await res.json()) as { isAdmin: boolean };
  return isAdmin;
}
