import { arrayUnion } from "@react-native-firebase/firestore";

import { savePrivateUserData } from "@/services/firebase/user";
import {
  getExpoToken,
  hasAcceptedNotifications
} from "@/services/pushNotifications";
import { log } from "@/utils/logging";

export async function notificationsInit(userId: string) {
  try {
    const accepted = await hasAcceptedNotifications();
    if (!accepted) {
      return;
    }

    const expoToken = await getExpoToken();
    if (!expoToken) {
      log("No expo token found on device", "warn");
      return;
    }

    await savePrivateUserData(userId, { pushTokens: arrayUnion(expoToken) });
  } catch (error) {
    log(`Error initializing notifications: ${error}`, "error");
  }
}
