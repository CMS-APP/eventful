import { useTranslation } from "react-i18next";

import { ReactNode, useRef } from "react";

import { Platform, StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { BlurTargetView, BlurView } from "expo-blur";

import { AppStackParamList } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { shadows } from "@/design-system/tokens/shadows";

import { PhotoBoothPaywallFeatures } from "./PhotoBoothPaywallFeatures";

export function PhotoBoothHomeBlur({ children }: { children: ReactNode }) {
  const targetRef = useRef<View>(null);

  return (
    <View style={styles.blurContainer}>
      <BlurTargetView ref={targetRef} style={styles.target}>
        {children}
      </BlurTargetView>
      <BlurView
        intensity={40}
        tint="extraLight"
        blurTarget={targetRef}
        blurMethod={
          Platform.OS === "android" ? "dimezisBlurViewSdk31Plus" : undefined
        }
        blurReductionFactor={1}
        style={styles.blur}
        pointerEvents="none"
      />
    </View>
  );
}

export function PhotoBoothHomePaywall() {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<AppStackParamList>>();

  return (
    <View style={styles.content}>
      <IconTile
        icon="crown"
        size={64}
        iconSize={26}
        style={styles.iconCircle}
      />

      <Text type="subHeader" color={colors.black} center>
        {t("photoBooth.home.subscriptionRequired")}
      </Text>

      <PhotoBoothPaywallFeatures />

      <Button
        fullWidth
        text={t("photoBooth.home.subscribe")}
        leadingIcon="credit-card"
        onPress={() => navigation.navigate("Paywall", { type: "photoBooth" })}
        color={colors.secondary}
        textColor={colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blur: {
    ...StyleSheet.absoluteFill
  },
  blurContainer: {
    marginTop: -60
  },
  content: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    gap: 12,
    justifyContent: "center",
    paddingHorizontal: 24
  },
  iconCircle: {
    ...shadows.small
  },
  target: {
    backgroundColor: colors.white,
    gap: 22,
    paddingBottom: 24,
    paddingHorizontal: 24,
    paddingTop: 84
  }
});
