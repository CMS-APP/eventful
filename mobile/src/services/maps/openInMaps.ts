import { Linking, Platform } from "react-native";

import i18n from "@/locale/i18n";
import { showOptionsAlert } from "@/utils/alertModal";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

const GOOGLE_MAPS_IOS_SCHEME = "comgooglemaps://";

async function openAppleMaps(query: string) {
  await Linking.openURL(
    `https://maps.apple.com/?q=${encodeURIComponent(query)}`
  );
}

async function openGoogleMaps(query: string) {
  await Linking.openURL(
    `${GOOGLE_MAPS_IOS_SCHEME}?q=${encodeURIComponent(query)}`
  );
}

function openOrShowError(action: () => Promise<void>) {
  action().catch((error) => {
    showErrorToast(i18n.t("services.maps.openError"));
    log("Error Opening Maps: " + error, "error");
  });
}

export async function openInMaps(address: string) {
  try {
    if (Platform.OS === "android") {
      await Linking.openURL(`geo:0,0?q=${encodeURIComponent(address)}`);
      return;
    }

    const canOpenGoogleMaps = await Linking.canOpenURL(GOOGLE_MAPS_IOS_SCHEME);
    if (!canOpenGoogleMaps) {
      await openAppleMaps(address);
      return;
    }

    showOptionsAlert(
      i18n.t("services.maps.chooserTitle"),
      i18n.t("services.maps.chooserMessage"),
      [
        {
          text: i18n.t("services.maps.appleMaps"),
          onPress: () => openOrShowError(() => openAppleMaps(address))
        },
        {
          text: i18n.t("services.maps.googleMaps"),
          onPress: () => openOrShowError(() => openGoogleMaps(address))
        },
        { text: i18n.t("common.cancel"), style: "cancel" }
      ]
    );
  } catch (error) {
    showErrorToast(i18n.t("services.maps.openError"));
    log("Error Opening Maps: " + error, "error");
  }
}
