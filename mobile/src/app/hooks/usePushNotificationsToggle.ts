import { useDispatch, useSelector } from "react-redux";

import { useCallback } from "react";

import i18n from "@/locale/i18n";
import { trackSettingsNotificationsToggled } from "@/services/analytics/events";
import {
  enablePushNotifications,
  removeExpoToken,
  savePrivateUserData
} from "@/services/firebase/user";
import { registerForPushNotificationsAsync } from "@/services/pushNotifications";
import { UserState, setPushNotifications } from "@/store/UserSlice";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

export function usePushNotificationsToggle() {
  const dispatch = useDispatch();
  const userId = useSelector((state: UserState) => state.uid);
  const pushNotifications = useSelector(
    (state: UserState) => state.pushNotifications
  );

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

      await enablePushNotifications(userId, token);
      dispatch(setPushNotifications(true));
      trackSettingsNotificationsToggled("push", true);
    } catch (error) {
      log(`Error Toggling Push Notifications: ${error}`, "error");
      showErrorToast(
        i18n.t("app.pushNotificationsToggle.errorUpdatingNotifications")
      );
    }
  }, [pushNotifications, userId, dispatch]);

  return { pushNotifications, togglePushNotifications };
}
