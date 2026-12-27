import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { PlanType } from "@/app/context/payment/payments";

import { PaywallFeature } from "./PaywallFeature";

interface PaywallFeaturesProps {
  plan: PlanType;
}

export function PaywallFeatures({ plan }: PaywallFeaturesProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {plan === "photoBooth" && (
        <>
          <PaywallFeature
            icon="palette"
            description={t("paywall.paywallFeatures.photoBoothCustomise")}
          />
          <PaywallFeature
            icon="magic"
            description={t("paywall.paywallFeatures.photoBoothFilters")}
          />
          <PaywallFeature
            icon="lock"
            description={t("paywall.paywallFeatures.photoBoothLock")}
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
    gap: 14
  }
});
