import { useTranslation } from "react-i18next";

import { useCallback, useEffect, useState } from "react";

import { Keyboard } from "react-native";

import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface PhotoBoothUnlockModalProps {
  setLocked: (locked: boolean) => void;
  presentModal: boolean;
  setPresentModal: (presentModal: boolean) => void;
  lockPin: string;
  setLockPin: (lockPin: string) => void;
}

export function PhotoBoothUnlockModal({
  setLocked,
  presentModal,
  setPresentModal,
  lockPin,
  setLockPin
}: PhotoBoothUnlockModalProps) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [prevPresentModal, setPrevPresentModal] = useState(presentModal);

  const unlockButtonAction = useCallback(() => {
    if (lockPin.length !== 4) {
      alert(t("photoBooth.shared.enterFourDigitPin"));
      return;
    }

    if (input !== lockPin) {
      alert(t("photoBooth.unlockModal.incorrectPin"));
      return;
    }

    setLockPin("");
    setInput("");
    setLocked(false);
    setPresentModal(false);
  }, [lockPin, input, setLockPin, setInput, setLocked, setPresentModal, t]);

  useEffect(() => {
    if (input.length !== 4) return;
    (() => {
      Keyboard.dismiss();
      unlockButtonAction();
    })();
  }, [input, unlockButtonAction]);

  if (presentModal !== prevPresentModal) {
    setPrevPresentModal(presentModal);
    if (presentModal) {
      setInput("");
    }
  }

  return (
    <ModalView
      show={presentModal}
      setShow={setPresentModal}
      backgroundColor={colors.white}
      borderColor={colors.lightGray + "40"}
    >
      <Text type="header" color={colors.black}>
        {t("photoBooth.unlockModal.unlock")}
      </Text>

      <Input
        placeholder={t("photoBooth.unlockModal.enterPinPlaceholder")}
        value={input}
        onChangeText={setInput}
        keyboardType="number-pad"
        password
        backgroundColor={colors.white}
        textColor={colors.black}
      />

      <Button
        text={t("photoBooth.unlockModal.unlock")}
        leadingIcon="unlock"
        onPress={unlockButtonAction}
        color={colors.primary}
        textColor={colors.white}
      />

      <Button
        text={t("common.cancel")}
        onPress={() => setPresentModal(false)}
        color={colors.white}
        textColor={colors.black}
        leadingIcon={"times"}
      />
    </ModalView>
  );
}
