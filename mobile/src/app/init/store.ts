import Purchases, { LOG_LEVEL } from "react-native-purchases";

import { Platform } from "react-native";

import {
  checkIfPhotoBoothSubscription,
  checkIfPremiumSubscription
} from "@/app/context/payment/const";
import { log } from "@/utils/logging";

export const APIKeys = {
  apple: "appl_vEgCoymbcARgHbeFJiIwklqnzLs",
  google: "goog_uDISUbPwaDixBrUWEBDbmuxNTZj",
  test: "test_WPNpXdXjzcmseMiPJWGMGEbRBZs"
};

function getApiKey() {
  if (__DEV__) {
    return APIKeys.test;
  }
  return Platform.OS === "ios" ? APIKeys.apple : APIKeys.google;
}

export async function storeInit(userId: string, online: boolean) {
  if (!(await Purchases.isConfigured())) {
    const apiKey = getApiKey();
    Purchases.setLogLevel(LOG_LEVEL.INFO);
    Purchases.configure({ apiKey, appUserID: userId });
  }

  if (online && (await Purchases.getAppUserID()) !== userId) {
    await Purchases.logIn(userId);
  }
}

export async function storeSignOut() {
  if (!(await Purchases.isConfigured()) || (await Purchases.isAnonymous())) {
    return;
  }

  try {
    await Purchases.logOut();
  } catch (error) {
    log(`Error signing out from RevenueCat: ${error}`, "error");
  }
}

export async function hasPhotoBoothAccess(): Promise<boolean> {
  if (__DEV__) {
    return true;
  }

  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return (
      checkIfPremiumSubscription(customerInfo) ||
      checkIfPhotoBoothSubscription(customerInfo)
    );
  } catch (error) {
    log(`Error reading cached subscription: ${error}`, "warn");
    return false;
  }
}
