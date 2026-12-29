import { TouchableOpacity } from "react-native";

import { FontAwesome6 } from "@expo/vector-icons";

import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { haptics } from "@/utils/haptics";

type IconButtonProps = {
  icon: string;
  color: string;
  size?: "small" | "medium" | "large";
  onPress: () => void;
};

export function IconButton({
  icon,
  color,
  size = "medium",
  onPress
}: IconButtonProps) {
  const hitSlop = getHitSlop(size);

  const sizeMap = {
    small: 16,
    medium: 20,
    large: 24
  };

  function handlePress() {
    haptics.soft();
    onPress();
  }

  return (
    <TouchableOpacity onPress={handlePress} hitSlop={hitSlop}>
      <FontAwesome6 name={icon} color={color} size={sizeMap[size]} />
    </TouchableOpacity>
  );
}
