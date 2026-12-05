import { useTranslation } from "react-i18next";

import { useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { BudgetItem } from "@/types/BudgetItem";
import {
  formatAmountForInput,
  formatCurrency,
  getCurrencySymbolForDevice,
  parseAmount
} from "@/utils/currency";

import { getCategoryLabel } from "./categoryLabel";

interface BudgetItemModalProps {
  visible: boolean;
  setVisible: (show: boolean) => void;
  title: string;
  initialItem: BudgetItem | null;
  onSave: (item: BudgetItem) => void;
  onDelete: () => void;
}

export function BudgetItemModal({
  visible,
  setVisible,
  title,
  initialItem,
  onSave,
  onDelete
}: BudgetItemModalProps) {
  const { t } = useTranslation();
  const isEditing = !!initialItem;

  const [name, setName] = useState("");
  const [costText, setCostText] = useState("");
  const [quantityText, setQuantityText] = useState("1");

  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setName(initialItem?.item ?? "");
      setCostText(
        initialItem && initialItem.cost !== null
          ? formatAmountForInput(initialItem.cost)
          : ""
      );
      setQuantityText(String(initialItem?.quantity ?? 1));
    }
  }

  const handleSave = () => {
    if (!name.trim()) return;

    const item: BudgetItem = {
      item: name.trim(),
      cost: parseAmount(costText),
      quantity: Math.round(parseAmount(quantityText) ?? 0) || 1,
      paid: initialItem?.paid ?? false
    };

    onSave(item);
    setVisible(false);
  };

  const handleDelete = () => {
    onDelete();
    setVisible(false);
  };

  const cost = parseAmount(costText);
  const quantity = Math.round(parseAmount(quantityText) ?? 0);
  const currency = getCurrencySymbolForDevice();
  const category = getCategoryLabel(t, title);

  return (
    <ModalView show={visible} setShow={setVisible}>
      <View style={styles.headerContainer}>
        <Text type="header" color={colors.black}>
          {t(
            isEditing
              ? "events.budgetItemModal.editTitle"
              : "events.budgetItemModal.addTitle",
            { category }
          )}
        </Text>

        <View style={styles.flex}>
          {isEditing && (
            <TouchableOpacity
              onPress={handleDelete}
              hitSlop={getHitSlop("medium")}
            >
              <FontAwesome5 name="trash" size={24} color={colors.black} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Input
        placeholder={t("events.budgetItemModal.namePlaceholder", { category })}
        value={name}
        onChangeText={setName}
        backgroundColor={colors.lightGray}
        textColor={colors.black}
      />

      <View style={styles.row}>
        <Input
          placeholder={t("events.budgetItemModal.costPlaceholder", {
            currency
          })}
          value={costText}
          onChangeText={setCostText}
          backgroundColor={colors.lightGray}
          textColor={colors.black}
          keyboardType="decimal-pad"
          flex
        />
        <Input
          placeholder={t("events.budgetItemModal.quantityPlaceholder")}
          value={quantityText}
          onChangeText={setQuantityText}
          backgroundColor={colors.lightGray}
          textColor={colors.black}
          keyboardType="number-pad"
          flex
        />
      </View>

      {cost !== null && quantity > 1 && (
        <Text type="caption" color={colors.gray}>
          {t("events.budgetItemModal.perItemBreakdown", {
            total: formatCurrency(cost),
            quantity,
            each: formatCurrency(cost / quantity)
          })}
        </Text>
      )}

      <Button
        text={
          isEditing
            ? t("events.budgetItemModal.saveChanges")
            : t("events.budgetItemModal.addTitle", { category })
        }
        onPress={handleSave}
        color={colors.primary}
        textColor={colors.white}
        leadingIcon={isEditing ? "check" : "plus"}
      />
    </ModalView>
  );
}

const styles = StyleSheet.create({
  flex: {
    alignItems: "flex-end",
    flex: 1
  },
  headerContainer: {
    flexDirection: "row"
  },
  row: {
    flexDirection: "row",
    gap: 12
  }
});
