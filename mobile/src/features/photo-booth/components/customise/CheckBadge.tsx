import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { colors } from "@/design-system/tokens/colors";

export function CheckBadge() {
  return (
    <View style={styles.badge} pointerEvents="none">
      <FontAwesome5 name="check" size={10} color={colors.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: 11,
    height: 22,
    justifyContent: "center",
    position: "absolute",
    right: -6,
    top: -6,
    width: 22,
    zIndex: 1
  }
});
