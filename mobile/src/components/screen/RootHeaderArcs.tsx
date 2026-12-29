import { StyleSheet } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";

import { Arc } from "./Arc";

export function RootHeaderArcs() {
  return (
    <Arc
      size={radius.headerCurve}
      color={colors.primary}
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
