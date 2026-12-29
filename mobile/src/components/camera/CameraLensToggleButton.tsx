import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

import { cameraButtonStyles } from "./cameraButtonStyles";

interface CameraLensToggleButtonProps {
  active: boolean;
  onPress: () => void;
  disabled?: boolean;
}

export function CameraLensToggleButton({
  active,
  onPress,
  disabled = false
}: CameraLensToggleButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      hitSlop={getHitSlop("small")}
      disabled={disabled}
    >
      <View
        style={[
          cameraButtonStyles.button,
          cameraButtonStyles.square,
          disabled && cameraButtonStyles.disabled
        ]}
      >
        <Text style={styles.label}>{active ? "0.5x" : "1x"}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "600"
  }
});
