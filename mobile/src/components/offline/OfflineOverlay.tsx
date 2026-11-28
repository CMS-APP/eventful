import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { StyleSheet, View } from "react-native";

import { CommonActions } from "@react-navigation/native";

import { MaterialIcons } from "@expo/vector-icons";

import { reloadAppAsync } from "expo";

import { navigationRef } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { TextButton } from "@/design-system/components/buttons/TextButton";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { shadows } from "@/design-system/tokens/shadows";
import { TAB_BAR_HEIGHT } from "@/features/main/components/TabBar";
import { UserState } from "@/store/UserSlice";
import { haptics } from "@/utils/haptics";
import { log } from "@/utils/logging";

import { OfflineGlow } from "./OfflineGlow";

export function OfflineOverlay() {
  const insets = useSafeAreaInsets();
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
      log(`Error reloading app: ${error}`, "error")
    );
  };

  return (
    <View style={styles.overlay}>
      <OfflineGlow />

      <View
        style={[
          styles.content,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom }
        ]}
      >
        <View style={styles.iconCircle}>
          <MaterialIcons name="wifi-off" size={40} color={colors.primary} />
        </View>

        <Text type="title" color={colors.primary} style={styles.title}>
          You’re offline
        </Text>

        <Text type="body" color={colors.darkGray} center style={styles.message}>
          {hasPhotoBoothAccess
            ? "The photo booth still works. Everything else is back when you reconnect."
            : "Check your connection. Everything is back as soon as you reconnect."}
        </Text>

        <View style={styles.actions}>
          {hasPhotoBoothAccess ? (
            <>
              <Button
                text="Open photo booth"
                onPress={openPhotoBooth}
                color={colors.primary}
                textColor={colors.white}
                leadingIcon="camera"
              />
              <TextButton
                text="Try again"
                onPress={tryAgain}
                textColor={colors.primary}
                textAlign="center"
                type="body"
              />
            </>
          ) : (
            <Button
              text="Try again"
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
    ...shadows.mediumShadow,
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 44,
    height: 88,
    justifyContent: "center",
    width: 88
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
