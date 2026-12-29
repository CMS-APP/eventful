import { StyleSheet } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { shadows } from "@/design-system/tokens/shadows";

export const cameraButtonStyles = StyleSheet.create({
  button: {
    ...shadows.small,
    alignItems: "center",
    backgroundColor: colors.black,
    borderColor: colors.buttonBorder,
    borderRadius: radius.small,
    borderWidth: 0.5,
    justifyContent: "center",
    minHeight: 50,
    padding: 12
  },
  disabled: {
    opacity: 0.5
  },
  square: {
    height: 50,
    width: 60
  }
});
