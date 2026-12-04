import { appleAuth } from "@invertase/react-native-apple-authentication";
import {
  AppleAuthProvider,
  getAuth,
  signInWithCredential
} from "@react-native-firebase/auth";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";

import React from "react";

import { Platform } from "react-native";

import { CommonActions } from "@react-navigation/native";

import {
  ILoadingModalContext,
  useLoadingModal
} from "@/app/context/loading/LoadingModalContext";
import { dataInit } from "@/app/init/data";
import { navigationRef } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { colors } from "@/design-system/tokens/colors";
import { trackAuthSignIn, trackAuthSignUp } from "@/services/analytics/events";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { saveAppleOnboardingName } from "../utils";

export function AppleLogin() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { setLoading } = useLoadingModal() as ILoadingModalContext;

  if (Platform.OS !== "ios") {
    return null;
  }

  async function onAppleButtonPress() {
    try {
      setLoading(true);
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL]
      });

      if (!appleAuthRequestResponse.identityToken) {
        throw new Error("Apple Sign-In failed - no identify token returned");
      }

      const fullName = appleAuthRequestResponse.fullName;

      const { identityToken, nonce } = appleAuthRequestResponse;
      const appleCredential = AppleAuthProvider.credential(
        identityToken,
        nonce
      );

      const user = await signInWithCredential(getAuth(), appleCredential);
      const result = await dataInit(dispatch);
      if (user.additionalUserInfo?.isNewUser) {
        trackAuthSignUp();
      } else {
        trackAuthSignIn();
      }

      if (fullName?.givenName && fullName?.familyName) {
        await saveAppleOnboardingName(user.user, fullName);
      }

      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: result }]
        })
      );
    } catch (error: any) {
      if (error.code !== "1001") {
        log(`Error signing in with Apple: ${error}`, "error");
        showErrorToast(t("auth.appleLogin.errorSigningIn"));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      text={t("auth.appleLogin.continueWithApple")}
      onPress={onAppleButtonPress}
      color={colors.black}
      textColor={colors.white}
      leadingIcon="apple"
    />
  );
}
