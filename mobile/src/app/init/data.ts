import { reload, signOut } from "@react-native-firebase/auth";
import { serverTimestamp } from "@react-native-firebase/firestore";
import { Dispatch } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";

import { useCallback, useState } from "react";

import { CommonActions } from "@react-navigation/native";

import { useBoot } from "@/app/context/loading/BootContext";
import { checkAuth } from "@/app/init/auth";
import { getDeviceInfo } from "@/app/init/device";
import { FIREBASE_AUTH } from "@/app/init/firebase";
import { appDatabaseUpdate } from "@/app/init/migration";
import { resolveBootDeepLink } from "@/app/init/pendingDeepLink";
import { hasPhotoBoothAccess, storeInit } from "@/app/init/store";
import { navigationRef } from "@/app/navigation";
import {
  initAnalytics,
  setAnalyticsUserId
} from "@/services/analytics/analytics";
import {
  cleanupOrphanedData,
  getOwnUserInfo,
  savePrivateUserData
} from "@/services/firebase/user";
import { checkIsOnline } from "@/services/network";
import { clearStorage, setUserData, setUserInSentry } from "@/store/UserSlice";
import { User } from "@/types/User";
import { log } from "@/utils/logging";

import { notificationsInit } from "./notifications";
import { checkIfUpdateRequired } from "./version";

export async function dataInit(dispatch: Dispatch, nextStep?: () => void) {
  if (await checkIsOnline()) {
    return runDataInit(dispatch, true, nextStep);
  }

  const result = await runDataInit(dispatch, false, nextStep).catch((error) =>
    log(`Offline boot failed: ${error}`, "warn")
  );
  return result === "Main" ? result : "Offline";
}

async function runDataInit(
  dispatch: Dispatch,
  online: boolean,
  nextStep?: () => void
) {
  await initAnalytics();

  nextStep?.();
  const needsUpdate = online && (await checkIfUpdateRequired());
  if (needsUpdate) {
    return "Update";
  }

  nextStep?.();
  const user = await checkAuth();
  if (!user) {
    return "Auth";
  }

  try {
    await reload(user);
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (
      code === "auth/user-not-found" ||
      code === "auth/user-disabled" ||
      code === "auth/user-token-expired" ||
      code === "auth/invalid-user-token" ||
      code === "auth/no-current-user"
    ) {
      try {
        await signOut(FIREBASE_AUTH);
      } catch (error) {
        log(`Error signing out: ${error}`, "error");
      }
      dispatch(clearStorage());
      return "Auth";
    }
    if (code !== "auth/network-request-failed") {
      throw error;
    }
    log("Skipping auth reload: network unavailable", "warn");
  }

  const hasFederatedProvider = user.providerData.some(
    (provider) =>
      provider.providerId === "google.com" ||
      provider.providerId === "apple.com"
  );
  if (!hasFederatedProvider && !user.emailVerified) {
    return "Auth";
  }

  await storeInit(user.uid, online);
  if (!online && !(await hasPhotoBoothAccess())) {
    return "Offline";
  }
  nextStep?.();

  const userDetails = await getOwnUserInfo(user.uid);
  if (!userDetails || !userDetails?.firstName || !userDetails?.lastName) {
    dispatch(
      setUserData({
        uid: user.uid,
        email: user.email || undefined
      })
    );
    return "Onboarding";
  }

  nextStep?.();

  if (online) {
    cleanupOrphanedData(user.uid);
  }

  nextStep?.();
  const finalData = online ? await appDatabaseUpdate(userDetails) : userDetails;

  nextStep?.();
  const deviceInfo = getDeviceInfo();
  savePrivateUserData(user.uid, {
    ...deviceInfo,
    lastLaunchedAt: serverTimestamp()
  }).catch((error) => log(`Error saving device info: ${error}`, "error"));
  const finalDataWithDeviceInfo: User = {
    ...finalData,
    ...(deviceInfo as Partial<User>)
  };

  nextStep?.();
  if (online) {
    await notificationsInit(user.uid);
  }

  delete (finalDataWithDeviceInfo as unknown as Record<string, unknown>)
    .lastLaunchedAt;

  setUserInSentry(finalDataWithDeviceInfo);
  setAnalyticsUserId(user.uid);
  dispatch(setUserData(finalDataWithDeviceInfo));

  return "Main";
}

export function useDataInit() {
  const dispatch = useDispatch();
  const { startLoading, nextStep, stopLoading } = useBoot();
  const [bootError, setBootError] = useState<Error | null>(null);

  const initialize = useCallback(async () => {
    setBootError(null);
    startLoading();

    try {
      const result = await dataInit(dispatch, nextStep);
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: result }]
        })
      );
      resolveBootDeepLink(result);
    } catch (error) {
      log(`Error initialising app: ${error}`, "error");
      resolveBootDeepLink("Error");
      setBootError(error instanceof Error ? error : new Error(String(error)));
    } finally {
      stopLoading();
    }
  }, [dispatch, startLoading, nextStep, stopLoading]);

  return { initialize, bootError };
}
