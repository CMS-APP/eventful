import { Trans, useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { TextButton } from "@/design-system/components/buttons/TextButton";
import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface ResetLinkSentProps {
  email: string;
  resent: boolean;
  sending: boolean;
  onResend: () => void;
}

export function ResetLinkSent({
  email,
  resent,
  sending,
  onResend
}: ResetLinkSentProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <IconTile
        icon="envelope"
        size={72}
        iconSize={28}
        shape="square"
        backgroundColor={colors.primaryTint + "33"}
        iconColor={colors.primary}
      />
      <Text type="header" color={colors.black} center>
        {t("auth.resetLinkSent.title")}
      </Text>
      <Text type="body" color={colors.darkGray} center>
        <Trans
          i18nKey="auth.resetLinkSent.message"
          values={{ email }}
          components={{
            email: (
              <Text
                type="body"
                color={colors.primary}
                italic
                style={styles.email}
              >
                {null}
              </Text>
            )
          }}
        />
      </Text>
      <TextButton
        text={t(
          sending
            ? "auth.resetLinkSent.sending"
            : resent
              ? "auth.resetLinkSent.sentAgain"
              : "auth.resetLinkSent.resendLink"
        )}
        textColor={colors.primary}
        textAlign="center"
        type="body"
        onPress={onResend}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 12
  },
  email: {
    textTransform: "none"
  }
});
