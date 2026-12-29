import { StyleSheet, TouchableOpacity } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

interface MenuRowProps {
  icon: keyof typeof FontAwesome5.glyphMap;
  label: string;
  value?: string | number;
  onPress: () => void;
}

export function MenuRow({ icon, label, value, onPress }: MenuRowProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      hitSlop={getHitSlop("small")}
    >
      <IconTile icon={icon} />

      <Text type="subHeader" color={colors.black} style={styles.label}>
        {label}
      </Text>

      {value !== undefined && (
        <Text type="body" color={colors.gray}>
          {value}
        </Text>
      )}

      <FontAwesome5 name="chevron-right" size={14} color={colors.gray} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.small,
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    padding: 12
  },
  label: {
    flex: 1
  }
});
