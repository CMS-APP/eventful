import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { PlanType } from "@/app/context/payment/payments";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

import { PaywallFeature } from "./PaywallFeature";

interface PaywallFeaturesProps {
  plan: PlanType;
}

export function PaywallFeatures({ plan }: PaywallFeaturesProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text type="header" color={colors.black} style={styles.title}>
        {t("paywall.paywallFeatures.title")}
      </Text>

      {plan === "photoBooth" && (
        <>
          <PaywallFeature
            icon="image"
            description={t("paywall.paywallFeatures.photoBoothCreateMemories")}
          />
          <PaywallFeature
            icon="camera"
            description={t("paywall.paywallFeatures.photoBoothSaveShare")}
          />
        </>
      )}

      {plan === "premium" && (
        <>
          <PaywallFeature
            icon="plus"
            description={t("paywall.paywallFeatures.premiumAllPhotoBooth")}
          />
          <PaywallFeature
            icon="cloud"
            description={t("paywall.paywallFeatures.premiumShareGallery")}
          />
          <PaywallFeature
            icon="list-ul"
            description={t("paywall.paywallFeatures.premiumFoodDrinkLists")}
          />
          <PaywallFeature
            icon="heart"
            description={t("paywall.paywallFeatures.premiumRemoveWatermark")}
          />
          <PaywallFeature
            icon="credit-card"
            description={t("paywall.paywallFeatures.premiumBudget")}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingBottom: 12,
    paddingHorizontal: 24
  },
  title: {
    marginTop: 12
  }
});
