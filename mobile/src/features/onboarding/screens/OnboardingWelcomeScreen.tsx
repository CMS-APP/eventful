import { getAuth, signOut } from "@react-native-firebase/auth";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";

import { useEffect } from "react";

import { StatusBar } from "react-native";

import { CommonActions } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import {
  AllStackParamList,
  AppStackParamList,
  OnboardingStackParamList,
  navigationRef
} from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { colors } from "@/design-system/tokens/colors";
import { trackOnboardingStarted } from "@/services/analytics/events";
import { clearStorage } from "@/store/UserSlice";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { OnboardingLayout } from "../components/OnboardingLayout";

interface OnboardingWelcomeScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

export function OnboardingWelcomeScreen({
  navigation
}: OnboardingWelcomeScreenProps) {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  async function handleExit() {
    try {
      const auth = getAuth();
      await signOut(auth);
      await signOutNavigation();
    } catch (error) {
      log(`Error Signing Out: ${error}`, "error");
      showErrorToast(t("onboarding.welcome.errorSigningOut"));
    }
  }

  async function handleNext() {
    trackOnboardingStarted();
    (navigation as StackNavigationProp<OnboardingStackParamList>).navigate(
      "OnboardingNameInput"
    );
  }

  async function signOutNavigation() {
    StatusBar.setBarStyle("light-content");
    (navigation as StackNavigationProp<AppStackParamList>).navigate(
      "LoadingScreen"
    );

    setTimeout(() => {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "Auth" }]
        })
      );
      dispatch(clearStorage());
    }, 500);
  }

  useEffect(() => {
    StatusBar.setBarStyle("light-content");
  }, []);

  return (
    <OnboardingLayout
      step={1}
      onBack={handleExit}
      title={t("onboarding.welcome.title")}
      subtitle={t("onboarding.welcome.subtitle")}
      image={require("@/assets/onboarding/drinks.png")}
      imageSize={200}
      expandHero
    >
      <Button
        text={t("onboarding.welcome.letsGo")}
        color={colors.primary}
        textColor={colors.white}
        onPress={handleNext}
        leadingIcon="arrow-right"
      />
    </OnboardingLayout>
  );
}
