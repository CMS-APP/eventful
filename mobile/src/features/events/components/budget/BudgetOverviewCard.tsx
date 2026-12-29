import { useTranslation } from "react-i18next";

import { useCallback, useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { PremiumLock } from "@/components/premium/PremiumLock";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import {
  CATEGORY_CONFIG,
  getBudgetSummary
} from "@/features/events/utils/budget";
import { Event } from "@/types/Event";
import { formatCurrency } from "@/utils/currency";

import { BudgetMaxEditModal } from "./BudgetMaxEditModal";
import { BudgetSegmentedBar } from "./BudgetSegmentedBar";
import { getCategoryLabel } from "./categoryLabel";

interface BudgetOverviewCardProps {
  event: Event;
  setEvent: (event: Event) => void;
  premium: boolean;
  onPaywallPress: () => void;
}

export function BudgetOverviewCard({
  event,
  setEvent,
  premium,
  onPaywallPress
}: BudgetOverviewCardProps) {
  const { t } = useTranslation();
  const [showEditModal, setShowEditModal] = useState(false);
  const summary = getBudgetSummary(event);

  const handleEditPress = useCallback(() => {
    if (!premium) {
      onPaywallPress();
      return;
    }
    setShowEditModal(true);
  }, [premium, onPaywallPress]);

  const handleSaveBudgetMaximum = useCallback(
    (budgetMaximum: number) => {
      setEvent({ ...event, budgetMaximum });
    },
    [event, setEvent]
  );

  const denominator = Math.max(summary.totalSpent, summary.budgetMaximum);

  const segments = CATEGORY_CONFIG.map((category) => ({
    color: category.color,
    value: summary.perCategory[category.field].spent
  }));

  if (summary.overBudget) {
    segments.push({ color: colors.tertiary, value: summary.overAmount });
  }

  return (
    <PremiumLock
      locked={!premium}
      onPress={onPaywallPress}
      subtitle={t("paywall.paywallFeatures.premiumBudget")}
    >
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text type="caption" color={colors.gray}>
            {t("events.budgetOverview.totalSpent")}
          </Text>
          {summary.overBudget ? (
            <Text type="caption" color={colors.tertiary}>
              {t("events.budgetOverview.overAmount", {
                amount: formatCurrency(summary.overAmount)
              })}
            </Text>
          ) : (
            <Text type="caption" color={colors.gray}>
              {t("events.budgetOverview.itemCount", {
                count: summary.totalItemCount
              })}
            </Text>
          )}
        </View>

        <View style={styles.spentRow}>
          <Text type="title" color={colors.primary}>
            {formatCurrency(summary.totalSpent)}
          </Text>
          <Text type="body" color={colors.gray} style={styles.spentOfText}>
            {summary.budgetMaximum > 0
              ? t("events.budgetOverview.ofBudget", {
                  amount: formatCurrency(summary.budgetMaximum)
                })
              : t("events.budgetOverview.noBudget")}
          </Text>
        </View>

        <BudgetSegmentedBar segments={segments} denominator={denominator} />

        <View style={styles.legend}>
          {CATEGORY_CONFIG.map((category) => (
            <View key={category.field} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: category.color }]} />
              <Text type="caption" color={colors.black}>
                {getCategoryLabel(t, category.title).toUpperCase()}{" "}
                {formatCurrency(summary.perCategory[category.field].spent)}
              </Text>
            </View>
          ))}
        </View>

        <Divider />

        <View style={styles.statsRow}>
          <TouchableOpacity
            onPress={handleEditPress}
            style={styles.statColumn}
            hitSlop={getHitSlop("small")}
          >
            <View style={styles.statLabelRow}>
              <Text type="caption" color={colors.gray}>
                {t("events.budgetOverview.budgetLabel")}
              </Text>
              <FontAwesome5 name="edit" size={12} color={colors.gray} />
            </View>
            <Text type="subHeader" color={colors.black}>
              {formatCurrency(summary.budgetMaximum)}
            </Text>
          </TouchableOpacity>

          <View style={styles.statColumn}>
            <Text type="caption" color={colors.gray}>
              {t("events.budgetOverview.leftLabel")}
            </Text>
            <Text
              type="subHeader"
              color={summary.overBudget ? colors.tertiary : colors.black}
            >
              {summary.budgetMaximum > 0
                ? formatCurrency(
                    summary.overBudget
                      ? -Math.abs(summary.remaining)
                      : Math.abs(summary.remaining)
                  )
                : t("events.budgetOverview.notSet")}
            </Text>
          </View>
        </View>

        <BudgetMaxEditModal
          visible={showEditModal}
          setVisible={setShowEditModal}
          budgetMaximum={event.budgetMaximum}
          onSave={handleSaveBudgetMaximum}
        />
      </View>
    </PremiumLock>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.medium,
    gap: 16,
    padding: 20
  },
  dot: {
    borderRadius: 4,
    height: 8,
    width: 8
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    width: "45%"
  },
  spentOfText: {
    marginBottom: 4
  },
  spentRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 6
  },
  statColumn: {
    flex: 1,
    gap: 4
  },
  statLabelRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6
  },
  statsRow: {
    flexDirection: "row",
    gap: 12
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  }
});
