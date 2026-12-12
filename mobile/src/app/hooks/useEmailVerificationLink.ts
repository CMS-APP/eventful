import {
  applyActionCode,
  getAuth,
  getIdToken,
  reload
} from "@react-native-firebase/auth";
import { Dispatch } from "@reduxjs/toolkit";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";

import { useEffect } from "react";

import { CommonActions } from "@react-navigation/native";

import * as Linking from "expo-linking";

import { dataInit } from "@/app/init/data";
import { resolveBootDeepLink, runAfterBoot } from "@/app/init/pendingDeepLink";
import { navigationRef } from "@/app/navigation";
import { log } from "@/utils/logging";
import { showErrorToast, showSuccessToast } from "@/utils/toast";

const handledCodes = new Set<string>();

function verificationCode(url: string) {
  const { hostname, path, queryParams } = Linking.parse(url);
  const isVerifyLink =
    hostname === "app.eventfulapp.com" &&
    path === "verify-email" &&
    queryParams?.mode === "verifyEmail";
  return isVerifyLink && typeof queryParams.oobCode === "string"
    ? queryParams.oobCode
    : null;
}

async function verifyEmail(oobCode: string, dispatch: Dispatch, t: TFunction) {
  const auth = getAuth();
  if (auth.currentUser?.emailVerified) return;

  await applyActionCode(auth, oobCode);

  const user = auth.currentUser;
  if (!user) {
    showSuccessToast(t("auth.verifyLink.verifiedSignIn"));
    return;
  }

  await reload(user);
  await getIdToken(user, true);
  showSuccessToast(t("auth.verifyLink.verified"));

  const result = await dataInit(dispatch, () => {});
  navigationRef.dispatch(
    CommonActions.reset({ index: 0, routes: [{ name: result }] })
  );
  resolveBootDeepLink(result);
}

export function useEmailVerificationLink() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  useEffect(() => {
    function handleUrl(url: string | null) {
      const oobCode = url ? verificationCode(url) : null;
      if (!oobCode || handledCodes.has(oobCode)) return;
      handledCodes.add(oobCode);
      runAfterBoot(() =>
        verifyEmail(oobCode, dispatch, t).catch((error) => {
          log(`Error handling verification link: ${error}`, "error");
          showErrorToast(t("auth.verifyLink.failed"));
        })
      );
    }

    Linking.getInitialURL().then(handleUrl);
    const subscription = Linking.addEventListener("url", ({ url }) =>
      handleUrl(url)
    );
    return () => subscription.remove();
  }, [dispatch, t]);
}
