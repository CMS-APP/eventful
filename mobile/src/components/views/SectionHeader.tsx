import { StyleProp, StyleSheet, TextStyle } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface SectionHeaderProps {
  title: string;
  style?: StyleProp<TextStyle>;
}

export function SectionHeader({ title, style }: SectionHeaderProps) {
  return (
    <Text type="caption" color={colors.gray} style={[styles.title, style]}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    marginLeft: 4
  }
});
