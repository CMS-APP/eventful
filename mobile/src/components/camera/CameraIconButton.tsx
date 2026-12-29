import { TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

import { cameraButtonStyles } from "./cameraButtonStyles";

interface CameraIconButtonProps {
  onPress: () => void;
  icon: keyof typeof FontAwesome5.glyphMap;
  color?: string;
  iconColor?: string;
  disabled?: boolean;
}

export function CameraIconButton({
  onPress,
  icon,
  color,
  iconColor = colors.white,
  disabled = false
}: CameraIconButtonProps) {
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
          color ? { backgroundColor: color } : null,
          disabled && cameraButtonStyles.disabled
        ]}
      >
        <FontAwesome5 name={icon} size={20} color={iconColor} />
      </View>
    </TouchableOpacity>
  );
}
