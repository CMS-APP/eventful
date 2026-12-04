import { useTranslation } from "react-i18next";

import { useEffect, useState } from "react";

import { Keyboard } from "react-native";

import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { trackPhotoBoothLocked } from "@/services/analytics/events";

interface PhotoBoothLockModalProps {
  setLocked: (locked: boolean) => void;
  presentModal: boolean;
  setPresentModal: (presentModal: boolean) => void;
  setLockPin: (lockPin: string) => void;
}

export function PhotoBoothLockModal({
  setLocked,
  presentModal,
  setPresentModal,
  setLockPin
}: PhotoBoothLockModalProps) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [prevPresentModal, setPrevPresentModal] = useState(presentModal);

  if (presentModal !== prevPresentModal) {
    setPrevPresentModal(presentModal);
    if (presentModal) {
      setInput("");
    }
  }

  useEffect(() => {
    if (input.length === 4) {
      Keyboard.dismiss();
    }
  }, [input]);

  function lockButtonAction() {
    if (input.length !== 4) {
      alert(t("photoBooth.shared.enterFourDigitPin"));
      return;
    }

    setLockPin(input);
    setInput("");
    setLocked(true);
    setPresentModal(false);
    trackPhotoBoothLocked();
  }

  return (
    <ModalView
      show={presentModal}
      setShow={setPresentModal}
      backgroundColor={colors.white}
      borderColor={colors.lightGray + "40"}
    >
      <Text type="header" color={colors.black}>
        {t("photoBooth.lockModal.title")}
      </Text>

      <Input
        placeholder={t("photoBooth.lockModal.pinPlaceholder")}
        value={input}
        onChangeText={setInput}
        keyboardType="number-pad"
        password
        backgroundColor={colors.white}
        textColor={colors.black}
      />

      <Button
        text={t("photoBooth.lockModal.lock")}
        onPress={lockButtonAction}
        color={colors.primary}
        leadingIcon="lock"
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
