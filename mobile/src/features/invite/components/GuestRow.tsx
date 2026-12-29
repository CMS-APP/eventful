import { useTranslation } from "react-i18next";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { Pill } from "@/design-system/components/feedback/Pill";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { ContactIcon } from "@/features/home/components/ContactIcon";
import { responseLabel } from "@/features/invite/responseLabels";
import { User } from "@/types/User";

const RESPONSE_COLORS: Record<string, string> = {
  accept: colors.primary,
  maybe: colors.secondaryDark,
  decline: colors.tertiary
};

interface GuestRowProps {
  name: string;
  response: string;
  uid?: string;
  username?: string;
  onPress?: () => void;
}

export function GuestRow({
  name,
  response,
  uid,
  username,
  onPress
}: GuestRowProps) {
  const { t } = useTranslation();
  const statusColor = RESPONSE_COLORS[response] ?? colors.gray;

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      disabled={!onPress}
      hitSlop={getHitSlop("medium")}
    >
      <ContactIcon
        user={{ uid: uid ?? "", name } as User}
        type={uid ? "app" : "manual"}
      />
      <View style={styles.text}>
        <Text type="body" color={colors.black}>
          {name}
        </Text>
        {!!username && (
          <Text
            type="caption"
            italic
            color={colors.gray}
            style={styles.username}
          >
            @{username}
          </Text>
        )}
      </View>
      <Pill
        label={responseLabel(t, response)}
        backgroundColor={statusColor + "26"}
        color={statusColor}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    ...card.small,
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    padding: 12
  },
  text: {
    flex: 1,
    gap: 2
  },
  username: {
    textTransform: "none"
  }
});
