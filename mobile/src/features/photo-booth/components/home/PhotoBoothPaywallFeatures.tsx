import { useTranslation } from "react-i18next";

import { Fragment } from "react";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { shadows } from "@/design-system/tokens/shadows";

interface PhotoBoothPaywallFeature {
  icon: keyof typeof FontAwesome5.glyphMap;
  labelKey: string;
}

const FEATURES: PhotoBoothPaywallFeature[] = [
  { icon: "camera", labelKey: "photoBooth.paywallFeatures.unlimitedPhotos" },
  { icon: "cloud", labelKey: "photoBooth.paywallFeatures.sharedPhotoGallery" },
  { icon: "images", labelKey: "photoBooth.paywallFeatures.layoutsAndFilters" },
  { icon: "lock", labelKey: "photoBooth.paywallFeatures.lockingMode" }
];

export function PhotoBoothPaywallFeatures() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      {FEATURES.map((feature, index) => (
        <Fragment key={feature.labelKey}>
          {index > 0 && <Divider />}
          <View style={styles.row}>
            <View style={styles.iconContainer}>
              <FontAwesome5
                name={feature.icon}
                size={18}
                color={colors.white}
              />
            </View>
            <Text type="subHeader" color={colors.black}>
              {t(feature.labelKey)}
            </Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 20,
    ...shadows.large,
    paddingHorizontal: 16,
    width: "100%"
  },
  iconContainer: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    paddingVertical: 14
  }
});
