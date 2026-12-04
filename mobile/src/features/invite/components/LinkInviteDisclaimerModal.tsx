import { useTranslation } from "react-i18next";

import { Button } from "@/design-system/components/buttons/Button";
import { ModalView } from "@/design-system/components/overlays/ModalView";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface LinkInviteDisclaimerModalProps {
  presentModal: boolean;
  setPresentModal: (presentModal: boolean) => void;
  onAccept: () => void;
}

export function LinkInviteDisclaimerModal({
  presentModal,
  setPresentModal,
  onAccept
}: LinkInviteDisclaimerModalProps) {
  const { t } = useTranslation();
  return (
    <ModalView
      show={presentModal}
      setShow={setPresentModal}
      backgroundColor={colors.white}
    >
      <Text type="header" color={colors.black}>
        {t("invite.shared.enableLinkInvite")}
      </Text>

      <Text type="body" color={colors.black}>
        {t("invite.linkDisclaimer.message")}
      </Text>

      <Button
        text={t("invite.linkDisclaimer.enable")}
        onPress={onAccept}
        color={colors.primary}
        textColor={colors.white}
        leadingIcon={"check"}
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
