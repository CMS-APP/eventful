import { StyleSheet } from "react-native";

import { colors } from "@/design-system/tokens/colors";

import { Arc } from "./Arc";

const ARC_SIZE = 48;
const ARC_COLOR = colors.primary;

export function RootHeaderArcs() {
  return (
    <Arc
      size={ARC_SIZE}
      color={ARC_COLOR}
      variant="topLeft"
      style={styles.arc}
    />
  );
}

const styles = StyleSheet.create({
  arc: {
    left: 0,
    position: "absolute",
    top: "100%"
  }
});
