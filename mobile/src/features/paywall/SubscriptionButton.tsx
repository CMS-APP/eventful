import { useTranslation } from "react-i18next";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { Subscription } from "@/types/Subscription";
import { haptics } from "@/utils/haptics";

interface SubscriptionButtonProps {
  subscription: Subscription;
  selectedSubscription: Subscription;
  setSelectedSubscription: (subscription: Subscription) => void;
}

export function SubscriptionButton({
  subscription,
  selectedSubscription,
  setSelectedSubscription
}: SubscriptionButtonProps) {
  const { t } = useTranslation();
  const selected = selectedSubscription.id === subscription.id;
  const yearly = !!subscription.description;
  const note =
    yearly && subscription.monthlyPrice
      ? t("paywall.paywallScreen.yearlyMonthly", {
          price: subscription.monthlyPrice
        })
      : t("paywall.paywallScreen.cancelAnytime");

  return (
    <TouchableOpacity
      onPress={() => {
        haptics.soft();
        setSelectedSubscription(subscription);
      }}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>

      <View style={styles.info}>
        <Text type="header" color={colors.black} style={styles.title}>
          {subscription.title}
        </Text>
        <Text type="caption" color={colors.darkGray} style={styles.note}>
          {note}
        </Text>
      </View>

      <Text type="body" color={colors.black} style={styles.price}>
        {subscription.priceString}
      </Text>

      {yearly && (
        <View style={styles.badge}>
          <Text type="footnote" color={colors.white}>
            {subscription.description}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: radius.pill,
    height: 20,
    justifyContent: "center",
    paddingHorizontal: 10,
    position: "absolute",
    right: 16,
    top: -10
  },
  card: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: 20,
    borderWidth: 2,
    flexDirection: "row",
    gap: 14,
    minHeight: 76,
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  cardSelected: {
    backgroundColor: colors.primaryTint + "1A",
    borderColor: colors.primary
  },
  info: {
    flex: 1,
    gap: 2
  },
  note: {
    textTransform: "none"
  },
  price: {
    fontFamily: "poppinsMedium",
    fontSize: 14,
    letterSpacing: 0,
    textTransform: "none"
  },
  radio: {
    alignItems: "center",
    borderColor: colors.primaryTint2,
    borderRadius: 11,
    borderWidth: 2,
    height: 22,
    justifyContent: "center",
    width: 22
  },
  radioDot: {
    backgroundColor: colors.primary,
    borderRadius: 5,
    height: 10,
    width: 10
  },
  radioSelected: {
    borderColor: colors.primary
  },
  title: {
    fontSize: 20,
    lineHeight: 24
  }
});
