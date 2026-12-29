import { useDispatch, useSelector } from "react-redux";

import { useCallback, useEffect, useState } from "react";

import { AppState } from "react-native";

import * as Notifications from "expo-notifications";

import i18n from "@/locale/i18n";
import { trackSettingsNotificationsToggled } from "@/services/analytics/events";
import {
  enablePushNotifications,
  removeExpoToken,
  savePrivateUserData
} from "@/services/firebase/user";
import { registerForPushNotificationsAsync } from "@/services/pushNotifications";
import { UserState, setPushNotifications } from "@/store/UserSlice";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

export function usePushNotificationsToggle() {
  const dispatch = useDispatch();
  const userId = useSelector((state: UserState) => state.uid);
  const pushEnabled = useSelector(
    (state: UserState) => state.pushNotifications
  );
  const [osGranted, setOsGranted] = useState(true);
  const pushNotifications = pushEnabled && osGranted;

  useEffect(() => {
    async function checkPermission() {
      const { status } = await Notifications.getPermissionsAsync();
      setOsGranted(status === "granted");
    }

    checkPermission();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") checkPermission();
    });
    return () => subscription.remove();
  }, []);

  const togglePushNotifications = useCallback(async () => {
    try {
      if (pushNotifications) {
        await Promise.all([
          removeExpoToken(userId),
          savePrivateUserData(userId, { pushNotifications: false })
        ]);
        dispatch(setPushNotifications(false));
        trackSettingsNotificationsToggled("push", false);
        return;
      }

      const token = await registerForPushNotificationsAsync();
      if (!token) {
        return;
      }
      setOsGranted(true);

      await enablePushNotifications(userId, token);
      dispatch(setPushNotifications(true));
      trackSettingsNotificationsToggled("push", true);
    } catch (error) {
      logError("Error Toggling Push Notifications", error);
      showErrorToast(
        i18n.t("app.pushNotificationsToggle.errorUpdatingNotifications")
      );
    }
  }, [pushNotifications, userId, dispatch]);

  return { pushNotifications, togglePushNotifications };
}
