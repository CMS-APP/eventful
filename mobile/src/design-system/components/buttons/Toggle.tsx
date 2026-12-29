import { Switch } from "react-native";

import { colors } from "@/design-system/tokens/colors";

interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function Toggle({ value, onValueChange, disabled }: ToggleProps) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ true: colors.primary, false: colors.lightGray }}
      thumbColor={colors.white}
      ios_backgroundColor={colors.lightGray}
    />
  );
}
