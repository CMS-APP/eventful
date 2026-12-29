import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { shadows } from "@/design-system/tokens/shadows";

import { RAISED_CIRCLE_SIZE, RAISED_CIRCLE_TOP_OFFSET } from "./TabBarBorder";

const CROWN_BADGE_SIZE = 20;

interface TabBarCameraProps {
  hasAccess: boolean;
  isFocused: boolean;
}

export function TabBarCamera({ hasAccess, isFocused }: TabBarCameraProps) {
  const fillColor = colors.white;
  const glyphColor = isFocused ? colors.secondary : colors.black;

  return (
    <View style={[styles.raisedCircle, { backgroundColor: fillColor }]}>
      <FontAwesome5 name="camera" size={24} color={glyphColor} />

      {!hasAccess && (
        <View style={styles.crownBadge}>
          <FontAwesome5 name="crown" size={10} color={colors.secondary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  crownBadge: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: CROWN_BADGE_SIZE / 2,
    borderWidth: 0.5,
    height: CROWN_BADGE_SIZE,
    justifyContent: "center",
    position: "absolute",
    right: -4,
    top: -4,
    width: CROWN_BADGE_SIZE
  },
  raisedCircle: {
    ...card.medium,
    ...shadows.small,
    alignItems: "center",
    alignSelf: "center",
    borderRadius: RAISED_CIRCLE_SIZE / 2,
    height: RAISED_CIRCLE_SIZE,
    justifyContent: "center",
    position: "absolute",
    top: -RAISED_CIRCLE_TOP_OFFSET,
    width: RAISED_CIRCLE_SIZE
  }
});
