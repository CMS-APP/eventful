import { useTranslation } from "react-i18next";

import { Platform, StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { BlurView } from "expo-blur";

import { AppStackParamList } from "@/app/navigation";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

import { PhotoBoothPaywallFeatures } from "./PhotoBoothPaywallFeatures";

export function PhotoBoothHomeBlur() {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<AppStackParamList>>();

  return (
    <>
      <BlurView
        intensity={40}
        tint="light"
        experimentalBlurMethod={
          Platform.OS === "android" ? "dimezisBlurView" : undefined
        }
        style={styles.blur}
        pointerEvents="none"
      />

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <FontAwesome5 name="crown" size={26} color={colors.white} />
        </View>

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
    </>
  );
}

const styles = StyleSheet.create({
  blur: {
    ...StyleSheet.absoluteFill
  },
  content: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    gap: 12,
    justifyContent: "center",
    paddingHorizontal: 24
  },
  iconCircle: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 32,
    height: 64,
    justifyContent: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    width: 64
  }
});
