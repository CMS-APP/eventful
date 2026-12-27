import Svg, { Path } from "react-native-svg";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { colors } from "@/design-system/tokens/colors";

type FootNoteProps = {
  icon?: keyof typeof FontAwesome5.glyphMap;
  color: string;
  colorLeft: string;
};

export function FootNote({ icon, color, colorLeft }: FootNoteProps) {
  return (
    <View style={styles.container}>
      <Svg width={70} height={85} style={styles.shape}>
        <Path d="M10 25 V40 H0 Z" fill={colorLeft} />
        <Path d="M10 25 H70 V85 L40 70 L10 85 Z" fill={color} />
      </Svg>
      <View style={styles.icon}>
        <FontAwesome5 name={icon} size={24} color={colors.white} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 0,
    marginLeft: 40,
    width: 70
  },
  icon: {
    alignItems: "center",
    left: 10,
    position: "absolute",
    top: -5,
    width: 60
  },
  shape: {
    position: "absolute",
    top: -40
  }
});
