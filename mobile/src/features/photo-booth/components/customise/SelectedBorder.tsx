import { StyleSheet, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";

export function SelectedBorder() {
  return <View style={styles.border} pointerEvents="none" />;
}

const styles = StyleSheet.create({
  border: {
    borderColor: colors.secondary,
    borderRadius: 16,
    borderWidth: 3,
    bottom: -0.5,
    left: -0.5,
    position: "absolute",
    right: -0.5,
    top: -0.5
  }
});
