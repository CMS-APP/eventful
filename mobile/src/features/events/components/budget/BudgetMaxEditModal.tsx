import { useTranslation } from "react-i18next";

import { useState } from "react";

import { StyleSheet, View } from "react-native";

import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import {
  formatAmountForInput,
  getCurrencySymbolForDevice,
  parseAmount
} from "@/utils/currency";

interface BudgetMaxEditModalProps {
  visible: boolean;
  setVisible: (show: boolean) => void;
  budgetMaximum: number;
  onSave: (budgetMaximum: number) => void;
}

export function BudgetMaxEditModal({
  visible,
  setVisible,
  budgetMaximum,
  onSave
}: BudgetMaxEditModalProps) {
  const { t } = useTranslation();
  const [amountText, setAmountText] = useState(String(budgetMaximum || ""));
  const [prevVisible, setPrevVisible] = useState(visible);
  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setAmountText(budgetMaximum ? formatAmountForInput(budgetMaximum) : "");
    }
  }

  const handleSave = () => {
    onSave(parseAmount(amountText) ?? 0);
    setVisible(false);
  };

  return (
    <ModalView show={visible} setShow={setVisible}>
      <View style={styles.headerContainer}>
        <Text type="header" color={colors.black}>
          {t("events.budgetMaxEdit.title")}
        </Text>
      </View>

      <Input
        placeholder={t("events.budgetMaxEdit.amountPlaceholder", {
          currency: getCurrencySymbolForDevice()
        })}
        value={amountText}
        onChangeText={setAmountText}
        backgroundColor={colors.lightGray}
        textColor={colors.black}
        keyboardType="decimal-pad"
      />

      <Button
        text={t("common.save")}
        onPress={handleSave}
        color={colors.primary}
        textColor={colors.white}
        leadingIcon="check"
      />
    </ModalView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    alignItems: "center"
  }
});
