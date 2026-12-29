import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";

interface PillProps {
  label: string;
  icon?: keyof typeof FontAwesome5.glyphMap;
  backgroundColor?: string;
  color?: string;
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function Pill({
  label,
  icon,
  backgroundColor = colors.primary,
  color = colors.white,
  borderColor,
  style
}: PillProps) {
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor },
        borderColor ? { borderColor, borderWidth: 1 } : null,
        style
      ]}
    >
      {icon && <FontAwesome5 name={icon} size={10} color={color} />}
      <Text type="caption" color={color}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: "center",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6
  }
});
