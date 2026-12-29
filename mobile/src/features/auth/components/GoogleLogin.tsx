import {
  GoogleAuthProvider,
  getAuth,
  signInWithCredential
} from "@react-native-firebase/auth";
import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes
} from "@react-native-google-signin/google-signin";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";

import { useState } from "react";

import { CommonActions } from "@react-navigation/native";

import { dataInit } from "@/app/init/data";
import { navigationRef } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { colors } from "@/design-system/tokens/colors";
import { trackAuthSignIn, trackAuthSignUp } from "@/services/analytics/events";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { saveGoogleOnboardingName } from "../utils";

export function GoogleLogin() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useDispatch();

  async function onGoogleButtonPress() {
    if (isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      await GoogleSignin.hasPlayServices();

      const signInResult = await GoogleSignin.signIn();
      const idToken = signInResult.data?.idToken;

      if (!idToken) {
        throw new Error("No ID token found");
      }

      const googleCredential = GoogleAuthProvider.credential(
        signInResult?.data?.idToken
      );

      const user = await signInWithCredential(getAuth(), googleCredential);
      const result = await dataInit(dispatch);
      if (user.additionalUserInfo?.isNewUser) {
        trackAuthSignUp();
      } else {
        trackAuthSignIn();
      }

      if (user.additionalUserInfo?.profile) {
        await saveGoogleOnboardingName(
          user.user,
          user.additionalUserInfo?.profile
        );
      }

      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: result }]
        })
      );
    } catch (error) {
      if (
        (isErrorWithCode(error) &&
          error.code === statusCodes.SIGN_IN_CANCELLED) ||
        error?.toString() === "Error: No ID token found"
      ) {
        return;
      }
      showErrorToast(t("auth.googleLogin.errorSigningIn"));
      logError("Error Signing In With Google", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Button
      text={t("auth.googleLogin.continueWithGoogle")}
      onPress={onGoogleButtonPress}
      color={colors.white}
      textColor={colors.black}
      leadingIcon="google"
      disabled={isSubmitting}
      loading={isSubmitting}
    />
  );
}
