import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { useContext } from "react";

import { StyleSheet, View } from "react-native";

import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";
import { CommonActions } from "@react-navigation/native";

import { MaterialIcons } from "@expo/vector-icons";

import { reloadAppAsync } from "expo";

import { navigationRef } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { TextButton } from "@/design-system/components/buttons/TextButton";
import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { shadows } from "@/design-system/tokens/shadows";
import { UserState } from "@/store/UserSlice";
import { haptics } from "@/utils/haptics";
import { logError } from "@/utils/logging";

import { OfflineGlow } from "./OfflineGlow";

export function OfflineOverlay() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useContext(BottomTabBarHeightContext) ?? 0;
  const hasPhotoBoothAccess = useSelector(
    (state: UserState) => state.premium || state.photoBooth
  );

  const openPhotoBooth = () => {
    haptics.soft();
    navigationRef.dispatch(
      CommonActions.navigate({ name: "Main", params: { screen: "PhotoBooth" } })
    );
  };

  const tryAgain = () => {
    haptics.soft();
    reloadAppAsync("Reload from offline screen").catch((error) =>
      logError("Error reloading app", error)
    );
  };

  return (
    <View style={styles.overlay}>
      <OfflineGlow />

      <View
        style={[
          styles.content,
          { paddingBottom: tabBarHeight || insets.bottom }
        ]}
      >
        <IconTile
          size={88}
          backgroundColor={colors.white}
          style={styles.iconCircle}
        >
          <MaterialIcons name="wifi-off" size={40} color={colors.primary} />
        </IconTile>

        <Text type="title" color={colors.primary} style={styles.title}>
          {t("components.offlineOverlay.title")}
        </Text>

        <Text type="body" color={colors.darkGray} center style={styles.message}>
          {hasPhotoBoothAccess
            ? t("components.offlineOverlay.messagePhotoBooth")
            : t("components.offlineOverlay.message")}
        </Text>

        <View style={styles.actions}>
          {hasPhotoBoothAccess ? (
            <>
              <Button
                text={t("components.offlineOverlay.openPhotoBooth")}
                onPress={openPhotoBooth}
                color={colors.primary}
                textColor={colors.white}
                leadingIcon="camera"
              />
              <TextButton
                text={t("common.tryAgain")}
                onPress={tryAgain}
                textColor={colors.primary}
                textAlign="center"
                type="body"
              />
            </>
          ) : (
            <Button
              text={t("common.tryAgain")}
              onPress={tryAgain}
              color={colors.primary}
              textColor={colors.white}
              leadingIcon="redo"
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    alignItems: "center",
    gap: 12,
    marginTop: 12
  },
  content: {
    alignItems: "center",
    flex: 1,
    gap: 20,
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingTop: 120
  },
  iconCircle: {
    ...shadows.medium
  },
  message: {
    lineHeight: 20,
    maxWidth: 280
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.white
  },
  title: {
    marginTop: 8
  }
});
