import { TouchableOpacity, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";

import { cameraButtonStyles } from "./cameraButtonStyles";

interface CameraActionButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function CameraActionButton({
  label,
  onPress,
  disabled = false
}: CameraActionButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      hitSlop={getHitSlop("small")}
    >
      <View
        style={[
          cameraButtonStyles.button,
          disabled && cameraButtonStyles.disabled
        ]}
      >
        <Text type="subHeader" color={colors.white}>
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
