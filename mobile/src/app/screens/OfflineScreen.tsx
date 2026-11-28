import { useEffect, useRef } from "react";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { useNetwork } from "@/app/context/network/NetworkContext";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { haptics } from "@/utils/haptics";

export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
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
      <FontAwesome5 name="wifi" size={64} color={colors.white} />

      <Text type="header" color={colors.white}>
        You&apos;re offline
      </Text>

      <Text type="body" color={colors.white} center>
        Eventful needs an internet connection right now. We&apos;ll carry on
        automatically once you&apos;re back online, or tap below to try again.
      </Text>

      <Button
        text="Try Again"
        onPress={handleRetry}
        color={colors.primaryTint}
        textColor={colors.white}
        leadingIcon="redo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: colors.primary,
    flex: 1,
    gap: 12,
    justifyContent: "center",
    padding: 24
  }
});
