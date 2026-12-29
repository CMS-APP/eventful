import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface SettingsPasswordModalProps {
  presentPasswordModal: boolean;
  setPresentPasswordModal: (presentPasswordModal: boolean) => void;
  inputText: string;
  setInputText: (inputText: string) => void;
  submitFunction: () => void;
}

export function SettingsPasswordModal({
  presentPasswordModal,
  setPresentPasswordModal,
  inputText,
  setInputText,
  submitFunction
}: SettingsPasswordModalProps) {
  const { t } = useTranslation();
  return (
    <ModalView
      show={presentPasswordModal}
      setShow={setPresentPasswordModal}
      backgroundColor={colors.white}
      borderColor={colors.lightGray + "40"}
    >
      <Text type="header" color={colors.black}>
        {t("settings.dataSettings.deleteAccount")}
      </Text>

      <View style={styles.container}>
        <Input
          placeholder={t("settings.settingsPasswordModal.passwordHint")}
          label={t("settings.settingsPasswordModal.passwordPlaceholder")}
          value={inputText}
          onChangeText={setInputText}
          password
        />

        <Button
          text={t("common.delete")}
          color={colors.tertiary}
          textColor={colors.white}
          onPress={() => {
            setPresentPasswordModal(false);
            submitFunction();
          }}
          leadingIcon="trash-alt"
        />
      </View>
    </ModalView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    width: "100%"
  }
});
