import Purchases, { LOG_LEVEL } from "react-native-purchases";

import { Platform } from "react-native";

import {
  checkIfPhotoBoothSubscription,
  checkIfPremiumSubscription
} from "@/app/context/payment/const";
import { log } from "@/utils/logging";

export const APIKeys = {
  apple: "appl_vEgCoymbcARgHbeFJiIwklqnzLs",
  google: "goog_uDISUbPwaDixBrUWEBDbmuxNTZj"
};

export async function storeInit(userId: string, online: boolean) {
  if (await Purchases.isConfigured()) {
    return;
  }

  const apiKey = Platform.OS === "ios" ? APIKeys.apple : APIKeys.google;

  Purchases.setLogLevel(LOG_LEVEL.INFO);
  Purchases.configure({ apiKey });
  if (online) {
    await Purchases.logIn(userId);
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
