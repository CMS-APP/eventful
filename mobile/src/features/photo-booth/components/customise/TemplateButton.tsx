import { useTranslation } from "react-i18next";
import { captureRef } from "react-native-view-shot";

import { useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { useAppDimensions } from "@/app/hooks/useAppDimensions";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";
import { trackPhotoBoothTemplateShared } from "@/services/analytics/events";
import { sharePhoto } from "@/services/photo-booth/localPhotos";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import {
  getCollageCaptureOptions,
  getCollageUnit
} from "../result/collageScale";
import { BackgroundTemplate } from "./BackgroundTemplate";
import { getCollageGeometry } from "./collageGeometry";

export function TemplateButton() {
  const { t } = useTranslation();
  const { collageStyle } = usePhotoBoothSettings();
  const { collageSize: size } = usePhotoBoothBackground();
  const { screenWidth } = useAppDimensions();
  const unit = getCollageUnit(screenWidth);
  const [sharing, setSharing] = useState(false);
  const templateRef = useRef<View>(null);

  const geometry = useMemo(
    () => getCollageGeometry(collageStyle, unit),
    [collageStyle, unit]
  );

  async function handlePress() {
    if (!templateRef.current || !size || sharing) return;

    try {
      setSharing(true);
      const uri = await captureRef(
        templateRef.current,
        getCollageCaptureOptions(size)
      );
      const shared = await sharePhoto(uri, {
        title: t("photoBooth.template.shareTitle"),
        message: t("photoBooth.template.shareMessage"),
        filename: t("photoBooth.template.filename")
      });
      if (shared) trackPhotoBoothTemplateShared(collageStyle);
    } catch (error) {
      log(`Error creating background template: ${error}`, "error");
      showErrorToast(t("photoBooth.template.error"));
    } finally {
      setSharing(false);
    }
  }

  return (
    <>
      <TouchableOpacity
        hitSlop={getHitSlop("xSmall")}
        disabled={!size || sharing}
        onPress={handlePress}
        style={styles.button}
      >
        {sharing ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <FontAwesome5 name="download" size={11} color={colors.primary} />
        )}
        <Text type="caption" color={colors.primary} style={styles.text}>
          {t("photoBooth.layoutTab.template")}
        </Text>
      </TouchableOpacity>

      {size && (
        <View style={styles.offscreen} pointerEvents="none">
          <BackgroundTemplate
            ref={templateRef}
            geometry={geometry}
            size={size}
            unit={unit}
          />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    height: 44,
    paddingHorizontal: 12
  },
  offscreen: {
    left: -10000,
    position: "absolute",
    top: 0
  },
  text: {
    fontFamily: "poppinsMedium"
  }
});
