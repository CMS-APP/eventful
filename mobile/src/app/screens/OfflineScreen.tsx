import { useTranslation } from "react-i18next";

import { useEffect, useRef } from "react";

import { StyleSheet, View } from "react-native";

import { MaterialIcons } from "@expo/vector-icons";

import { useNetwork } from "@/app/context/network/NetworkContext";
import { OfflineGlow } from "@/components/offline/OfflineGlow";
import { Button } from "@/design-system/components/buttons/Button";
import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { shadows } from "@/design-system/tokens/shadows";
import { haptics } from "@/utils/haptics";

export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  const { isOnline } = useNetwork();
  const wasOnlineRef = useRef(isOnline);

  useEffect(() => {
    if (isOnline && !wasOnlineRef.current) {
      onRetry();
    }
    wasOnlineRef.current = isOnline;
  }, [isOnline, onRetry]);

  const handleRetry = () => {
    haptics.soft();
    onRetry();
  };

  return (
    <View style={styles.container}>
      <OfflineGlow />

      <View style={styles.content}>
        <IconTile
          size={88}
          backgroundColor={colors.white}
          style={styles.iconCircle}
        >
          <MaterialIcons name="wifi-off" size={40} color={colors.primary} />
        </IconTile>

        <Text type="title" color={colors.primary} style={styles.title}>
          {t("app.offlineScreen.title")}
        </Text>

        <Text type="body" color={colors.darkGray} center style={styles.message}>
          {t("app.offlineScreen.message")}
        </Text>

        <View style={styles.actions}>
          <Button
            text={t("common.tryAgain")}
            onPress={handleRetry}
            color={colors.primary}
            textColor={colors.white}
            leadingIcon="redo"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 12
  },
  container: {
    backgroundColor: colors.white,
    flex: 1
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
  title: {
    marginTop: 8
  }
});
