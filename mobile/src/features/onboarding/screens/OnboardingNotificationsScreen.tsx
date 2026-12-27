import { serverTimestamp } from "@react-native-firebase/firestore";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";

import { useState } from "react";

import { StackNavigationProp } from "@react-navigation/stack";

import { useDisableBackButton } from "@/app/hooks/useDisableBackButton";
import { usePushNotificationsToggle } from "@/app/hooks/usePushNotificationsToggle";
import { AllStackParamList } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { SwitchButton } from "@/design-system/components/buttons/SwitchButton";
import { SwitchButtonGroup } from "@/design-system/components/buttons/SwitchButtonGroup";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { trackOnboardingCompleted } from "@/services/analytics/events";
import { savePrivateUserData } from "@/services/firebase/user";
import { UserState, setEmailNotifications } from "@/store/UserSlice";

import { OnboardingLayout } from "../components/OnboardingLayout";

interface OnboardingNotificationsScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

export function OnboardingNotificationsScreen({
  navigation
}: OnboardingNotificationsScreenProps) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const userId = useSelector((state: UserState) => state.uid);
  const [emailNotifications, setEmailNotificationsLocal] = useState(true);

  const { pushNotifications, togglePushNotifications } =
    usePushNotificationsToggle();

  useDisableBackButton();

  async function finishNotificationsStep() {
    await savePrivateUserData(userId, {
      emailNotifications,
      lastLaunchedAt: serverTimestamp()
    });
    dispatch(setEmailNotifications(emailNotifications));
    trackOnboardingCompleted();
    navigation.navigate("Main" as never);
  }

  return (
    <OnboardingLayout
      step={3}
      title={t("onboarding.notifications.title")}
      subtitle={t("onboarding.notifications.subtitle")}
      image={require("@/assets/onboarding/notifications.png")}
      footer={
        <Button
          text={t("onboarding.notifications.finish")}
          color={colors.secondary}
          textColor={colors.white}
          onPress={finishNotificationsStep}
          leadingIcon="arrow-right"
        />
      }
    >
      <SwitchButtonGroup>
        <SwitchButton
          icon="bell"
          title={t("onboarding.notifications.pushTitle")}
          subtitle={t("onboarding.notifications.pushSubtitle")}
          value={pushNotifications}
          onChange={togglePushNotifications}
        />
        <SwitchButton
          icon="envelope"
          title={t("onboarding.notifications.emailTitle")}
          subtitle={t("onboarding.notifications.emailSubtitle")}
          value={emailNotifications}
          onChange={() => setEmailNotificationsLocal(!emailNotifications)}
        />
      </SwitchButtonGroup>

      <Text type="caption" color={colors.gray} center>
        {t("onboarding.notifications.changeAnyTime")}
      </Text>
    </OnboardingLayout>
  );
}
