import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

import { colors } from "@/design-system/tokens/colors";

interface DividerProps {
  style?: StyleProp<ViewStyle>;
}

export function Divider({ style }: DividerProps) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.lightGray,
    height: 1
  }
});
