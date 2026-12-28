import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { usePaymentProvider } from "@/app/context/payment/PaymentContext";
import { AppStackParamList } from "@/app/navigation";
import { openSubscriptionManagement } from "@/app/update";
import { Button } from "@/design-system/components/buttons/Button";
import { TextButton } from "@/design-system/components/buttons/TextButton";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

interface PaywallButtonsProps {
  price?: string;
  subscribeToProduct: () => void;
  isSubscribing?: boolean;
}

export function PaywallButtons({
  price,
  subscribeToProduct,
  isSubscribing = false
}: PaywallButtonsProps) {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<AppStackParamList>>();
  const { restorePermissions, user } = usePaymentProvider();
  const hasActiveSubscription = (user?.activeSubscriptions?.length ?? 0) > 0;

  const subscribeText = isSubscribing
    ? t("paywall.paywallButtons.openingStore")
    : [t("paywall.paywallButtons.subscribe"), price]
        .filter(Boolean)
        .join(" · ");

  async function restore() {
    try {
      await restorePermissions();
    } catch (error) {
      log(`Error Restoring Purchases: ${error}`, "error");
      showErrorToast(t("settings.accountSettings.errorRestoringPurchases"));
    }
  }

  return (
    <View style={styles.container}>
      <Button
        text={subscribeText}
        onPress={subscribeToProduct}
        color={colors.secondary}
        textColor={colors.white}
        leadingIcon="lock"
        disabled={isSubscribing}
        loading={isSubscribing}
        fullWidth
      />

      <Text type="caption" color={colors.darkGray} center style={styles.note}>
        {t("paywall.paywallScreen.renewNote")}
      </Text>

      <View style={styles.links}>
        <TextButton
          text={t("settings.accountSettings.restorePurchases")}
          textColor={colors.primary}
          textAlign="center"
          type="body"
          onPress={restore}
        />
        {hasActiveSubscription && (
          <TextButton
            text={t("paywall.paywallScreen.manageSubscription")}
            textColor={colors.primary}
            textAlign="center"
            type="body"
            onPress={openSubscriptionManagement}
          />
        )}
        <TextButton
          text={t("auth.legal.privacyPolicy")}
          textColor={colors.primary}
          textAlign="center"
          type="body"
          onPress={() =>
            navigation.navigate("WebView", {
              title: t("auth.legal.privacyPolicy"),
              uri: "https://app.eventfulapp.com/about/privacy-headerless"
            })
          }
        />
        <TextButton
          text={t("auth.legal.termsOfService")}
          textColor={colors.primary}
          textAlign="center"
          type="body"
          onPress={() =>
            navigation.navigate("WebView", {
              title: t("auth.legal.termsOfService"),
              uri: "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
            })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24
  },
  links: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center"
  },
  note: {
    textTransform: "none"
  }
});
