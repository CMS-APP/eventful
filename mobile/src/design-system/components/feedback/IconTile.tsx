import { ReactNode } from "react";

import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle
} from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { colors } from "@/design-system/tokens/colors";

interface IconTileProps {
  icon?: keyof typeof FontAwesome5.glyphMap;
  size?: number;
  iconSize?: number;
  shape?: "circle" | "square";
  backgroundColor?: string;
  iconColor?: string;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function IconTile({
  icon,
  size = 40,
  iconSize = Math.round(size * 0.4),
  shape = "circle",
  backgroundColor = colors.primary,
  iconColor = colors.white,
  loading = false,
  style,
  children
}: IconTileProps) {
  const borderRadius =
    shape === "circle" ? size / 2 : Math.round((size * 0.3) / 2) * 2;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor, borderRadius, height: size, width: size },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        (children ??
        (icon && (
          <FontAwesome5 name={icon} size={iconSize} color={iconColor} />
        )))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center"
  }
});
