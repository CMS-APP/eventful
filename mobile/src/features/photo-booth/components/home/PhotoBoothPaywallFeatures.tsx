import { useTranslation } from "react-i18next";

import { Fragment } from "react";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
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
            <IconTile icon={feature.icon} shape="square" iconSize={18} />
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
    ...card.medium,
    ...shadows.large,
    paddingHorizontal: 16,
    width: "100%"
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    paddingVertical: 14
  }
});
