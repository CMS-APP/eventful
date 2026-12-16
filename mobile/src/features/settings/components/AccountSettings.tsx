import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { usePaymentProvider } from "@/app/context/payment/PaymentContext";
import { usePushNotificationsToggle } from "@/app/hooks/usePushNotificationsToggle";
import { openSubscriptionManagement } from "@/app/update";
import { trackSettingsNotificationsToggled } from "@/services/analytics/events";
import { savePrivateUserData } from "@/services/firebase/user";
import { UserState, setEmailNotifications } from "@/store/UserSlice";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { ChangeNameModal } from "./ChangeNameModal";
import { SettingsCard, SettingsCardRow } from "./SettingsCard";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

export function AccountSettings() {
  const { t } = useTranslation();
  const [presentModal, setPresentModal] = useState(false);
  const [type, setType] = useState("");
  const [isRestoring, setIsRestoring] = useState(false);

  const dispatch = useDispatch();
  const userId = useSelector((state: UserState) => state.uid);
  const name = useSelector((state: UserState) => state.name);
  const username = useSelector((state: UserState) => state.username);
  const premium = useSelector((state: UserState) => state.premium);
  const photoBooth = useSelector((state: UserState) => state.photoBooth);
  const emailNotifications = useSelector(
    (state: UserState) => state.emailNotifications
  );

  const { pushNotifications, togglePushNotifications } =
    usePushNotificationsToggle();

  const paymentProvider = usePaymentProvider();
  const restorePermissions = paymentProvider?.restorePermissions;

  const handleToggleEmailNotifications = useCallback(async () => {
    try {
      const newValue = !emailNotifications;
      await savePrivateUserData(userId, { emailNotifications: newValue });
      dispatch(setEmailNotifications(newValue));
      trackSettingsNotificationsToggled("email", newValue);
    } catch (error) {
      log(`Error Updating Email Notifications: ${error}`, "error");
      showErrorToast(
        t("settings.accountSettings.errorUpdatingEmailNotifications")
      );
    }
  }, [emailNotifications, userId, dispatch, t]);

  const toggleModal = useCallback(
    () => setPresentModal(!presentModal),
    [presentModal]
  );

  const handleNamePress = useCallback(() => {
    setType("name");
    toggleModal();
  }, [toggleModal]);

  const handleUsernamePress = useCallback(() => {
    setType("username");
    toggleModal();
  }, [toggleModal]);

  const handleRestorePurchasesPress = useCallback(async () => {
    if (!restorePermissions) {
      return;
    }

    setIsRestoring(true);
    try {
      await restorePermissions();
    } catch (error) {
      log(`Error Restoring Purchases: ${error}`, "error");
      showErrorToast(t("settings.accountSettings.errorRestoringPurchases"));
    } finally {
      setIsRestoring(false);
    }
  }, [restorePermissions, t]);

  const handleManageSubscriptionPress = useCallback(async () => {
    try {
      await openSubscriptionManagement();
    } catch (error) {
      log(`Error Opening Settings: ${error}`, "error");
      showErrorToast(t("settings.accountSettings.errorOpeningSettings"));
    }
  }, [t]);

  const subscriptionRows: SettingsCardRow[] = [
    {
      icon: "crown",
      label: t("settings.accountSettings.manageSubscription"),
      value: t(
        premium
          ? "paywall.plans.premium"
          : photoBooth
            ? "paywall.plans.photoBooth"
            : "paywall.plans.free"
      ),
      onPress: handleManageSubscriptionPress
    },
    {
      icon: "shopping-cart",
      label: t("settings.accountSettings.restorePurchases"),
      onPress: handleRestorePurchasesPress,
      showChevron: false,
      loading: isRestoring
    }
  ];

  return (
    <View style={styles.container}>
      <ChangeNameModal
        presentModal={presentModal}
        setPresentModal={setPresentModal}
        type={type}
      />

      <View style={styles.section}>
        <SettingsSectionHeader
          title={t("settings.accountSettings.accountSection")}
        />
        <SettingsCard
          rows={[
            {
              icon: "user-edit",
              label: t("settings.accountSettings.name"),
              value: name,
              onPress: handleNamePress
            },
            {
              icon: "at",
              label: t("settings.accountSettings.username"),
              value: username,
              onPress: handleUsernamePress
            }
          ]}
        />
      </View>

      <View style={styles.section}>
        <SettingsSectionHeader
          title={t("settings.accountSettings.notificationsSection")}
        />
        <SettingsCard
          rows={[
            {
              icon: "bell",
              label: t("settings.accountSettings.pushNotifications"),
              toggle: {
                value: pushNotifications,
                onToggle: togglePushNotifications
              }
            },
            {
              icon: "envelope",
              label: t("settings.accountSettings.emailNotifications"),
              toggle: {
                value: emailNotifications,
                onToggle: handleToggleEmailNotifications
              }
            }
          ]}
        />
      </View>

      <View style={styles.section}>
        <SettingsSectionHeader
          title={t("settings.accountSettings.subscriptionSection")}
        />
        <SettingsCard rows={subscriptionRows} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
    marginTop: 6
  },
  section: {
    gap: 8
  }
});
