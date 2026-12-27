import { useTranslation } from "react-i18next";

import { ReactNode, useRef } from "react";

import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { BlurTargetView, BlurView } from "expo-blur";

import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";

interface PremiumLockProps {
  locked: boolean;
  onPress: () => void;
  subtitle: string;
  borderRadius?: number;
  children: ReactNode;
}

export function PremiumLock({
  locked,
  onPress,
  subtitle,
  borderRadius = 20,
  children
}: PremiumLockProps) {
  const { t } = useTranslation();
  const targetRef = useRef<View>(null);

  return (
    <View>
      <BlurTargetView ref={targetRef}>{children}</BlurTargetView>

      {locked && (
        <>
          <BlurView
            intensity={30}
            tint="light"
            blurTarget={targetRef}
            blurMethod={
              Platform.OS === "android" ? "dimezisBlurViewSdk31Plus" : undefined
            }
            style={[styles.blur, { borderRadius }]}
            pointerEvents="none"
          />

          <TouchableOpacity
            style={styles.overlay}
            onPress={onPress}
            activeOpacity={0.9}
          >
            <View style={styles.block}>
              <View style={styles.titleRow}>
                <View style={styles.crownCircle}>
                  <FontAwesome5
                    name="crown"
                    size={14}
                    color={colors.secondary}
                  />
                </View>
                <Text type="subHeader" color={colors.black}>
                  {t("paywall.plans.premium")}
                </Text>
              </View>

              <Text type="body" color={colors.gray} style={styles.subtitle}>
                {subtitle}
              </Text>

              <Button
                text={t("paywall.premiumLock.unlock")}
                onPress={onPress}
                color={colors.primary}
                textColor={colors.white}
                size="small"
                leadingIcon="crown"
              />
            </View>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    ...card.medium,
    alignItems: "center",
    gap: 10,
    marginHorizontal: 24,
    paddingHorizontal: 20,
    paddingVertical: 16
  },
  blur: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden"
  },
  crownCircle: {
    alignItems: "center",
    backgroundColor: colors.secondaryTint,
    borderRadius: 14,
    height: 28,
    justifyContent: "center",
    width: 28
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center"
  },
  subtitle: {
    textAlign: "center"
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8
  }
});
