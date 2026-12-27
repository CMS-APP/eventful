import { useTranslation } from "react-i18next";
import { PURCHASES_ERROR_CODE } from "react-native-purchases";

import { useCallback, useEffect, useMemo, useState } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { usePaymentProvider } from "@/app/context/payment/PaymentContext";
import {
  PlanType,
  getPhotoBoothProducts,
  getPremiumProducts,
  subscribeToProduct
} from "@/app/context/payment/payments";
import { AppStackParamList } from "@/app/navigation";
import { openSubscriptionManagement } from "@/app/update";
import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { TextButton } from "@/design-system/components/buttons/TextButton";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import {
  trackPaywallViewed,
  trackSubscribeButtonClicked
} from "@/services/analytics/events";
import { Subscription } from "@/types/Subscription";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { AllStackParamList } from "../../app/navigation";
import { PaywallButtons } from "./PaywallButtons";
import { PaywallFeatures } from "./PaywallFeatures";
import { SubscriptionButton } from "./SubscriptionButton";

const PLANS: PlanType[] = ["photoBooth", "premium"];

const PLAN_ANALYTICS_NAMES: Record<PlanType, string> = {
  photoBooth: "Photo Booth",
  premium: "Premium"
};

interface PaywallScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<AppStackParamList, "Paywall">;
}

export function PaywallScreen({ navigation, route }: PaywallScreenProps) {
  const { t } = useTranslation();
  const type = route.params?.type || "Photo Booth";
  const requestedPlan: PlanType = type === "Premium" ? "premium" : "photoBooth";
  const [loading, setLoading] = useState(false);
  const { products, purchasePackage, user } = usePaymentProvider();

  const hasActiveSubscription = (user?.activeSubscriptions?.length ?? 0) > 0;

  useEffect(() => {
    trackPaywallViewed(type);
  }, [type]);

  const [selectedPlan, setSelectedPlan] = useState<PlanType>("photoBooth");

  const photo_booth_subscriptions = useMemo(
    () => getPhotoBoothProducts(products),
    [products]
  );
  const premium_subscriptions = useMemo(
    () => getPremiumProducts(products),
    [products]
  );

  const [selectedSubscription, setSelectedSubscription] = useState(
    photo_booth_subscriptions && photo_booth_subscriptions.length > 0
      ? photo_booth_subscriptions[0]
      : ({} as Subscription)
  );

  const [prevSelectionDeps, setPrevSelectionDeps] = useState({
    requestedPlan,
    premium_subscriptions,
    photo_booth_subscriptions
  });
  if (
    requestedPlan !== prevSelectionDeps.requestedPlan ||
    premium_subscriptions !== prevSelectionDeps.premium_subscriptions ||
    photo_booth_subscriptions !== prevSelectionDeps.photo_booth_subscriptions
  ) {
    setPrevSelectionDeps({
      requestedPlan,
      premium_subscriptions,
      photo_booth_subscriptions
    });
    if (requestedPlan === "premium") {
      setSelectedPlan("premium");
      if (premium_subscriptions && premium_subscriptions.length > 0) {
        setSelectedSubscription(premium_subscriptions[0]);
      }
    } else {
      setSelectedPlan("photoBooth");
      if (photo_booth_subscriptions && photo_booth_subscriptions.length > 0) {
        setSelectedSubscription(photo_booth_subscriptions[0]);
      }
    }
  }

  const handleSubscribeToProduct = useCallback(async () => {
    if (!selectedSubscription?.id || products.length === 0 || loading) {
      return;
    }
    trackSubscribeButtonClicked(PLAN_ANALYTICS_NAMES[selectedPlan]);
    setLoading(true);
    try {
      await subscribeToProduct(
        products,
        selectedSubscription,
        selectedPlan,
        purchasePackage,
        navigation as StackNavigationProp<AppStackParamList>
      );
    } catch (error) {
      log(`Error Subscribing: ${error}`, "error");
      const errorCode = (error as { code?: string })?.code;
      if (errorCode === PURCHASES_ERROR_CODE.PURCHASE_NOT_ALLOWED_ERROR) {
        showErrorToast(t("paywall.paywallScreen.purchasesNotAllowed"));
      } else {
        showErrorToast(t("paywall.paywallScreen.errorSubscribing"));
      }
    } finally {
      setLoading(false);
    }
  }, [
    products,
    selectedSubscription,
    selectedPlan,
    purchasePackage,
    navigation,
    loading,
    t
  ]);

  function selectPlan(plan: string) {
    const next = plan as PlanType;
    setSelectedPlan(next);
    const list =
      next === "photoBooth" ? photo_booth_subscriptions : premium_subscriptions;
    if (list.length > 0) setSelectedSubscription(list[0]);
  }

  const subscriptions =
    selectedPlan === "photoBooth"
      ? photo_booth_subscriptions
      : premium_subscriptions;

  return (
    <Screen
      header={
        <StackHeader
          modal
          title={t("paywall.paywallScreen.title")}
          icon="crown"
          tabs={{
            options: PLANS.map((plan) => ({
              label: t(`paywall.plans.${plan}`),
              value: plan
            })),
            selected: selectedPlan,
            onSelect: selectPlan
          }}
        />
      }
      footer={
        <PaywallButtons
          price={selectedSubscription?.priceString}
          subscribeToProduct={handleSubscribeToProduct}
          isSubscribing={loading}
        />
      }
    >
      <View style={styles.container}>
        <PaywallFeatures plan={selectedPlan} />

        <View style={styles.plans}>
          <Text type="body" color={colors.primary}>
            {t("paywall.paywallScreen.choosePlan")}
          </Text>
          {subscriptions.map((subscription) => (
            <SubscriptionButton
              key={subscription.id}
              subscription={subscription}
              selectedSubscription={selectedSubscription}
              setSelectedSubscription={setSelectedSubscription}
            />
          ))}
        </View>

        {hasActiveSubscription && (
          <TextButton
            text={t("paywall.paywallScreen.manageSubscription")}
            textColor={colors.primaryTint}
            textAlign="center"
            type="body"
            onPress={openSubscriptionManagement}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
    paddingHorizontal: 24,
    paddingTop: 16
  },
  plans: {
    gap: 12
  }
});
