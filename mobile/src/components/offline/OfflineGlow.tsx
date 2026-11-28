import Svg, {
  Circle,
  Defs,
  Ellipse,
  RadialGradient,
  Stop
} from "react-native-svg";

import { StyleSheet, useWindowDimensions } from "react-native";

import { colors } from "@/design-system/tokens/colors";

export function OfflineGlow() {
  const { width } = useWindowDimensions();

  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="offlineGreen">
          <Stop offset="0" stopColor={colors.primary} stopOpacity={0.85} />
          <Stop offset="0.55" stopColor={colors.primary} stopOpacity={0.6} />
          <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="offlineGold">
          <Stop offset="0" stopColor={colors.secondary} stopOpacity={0.45} />
          <Stop offset="1" stopColor={colors.secondary} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse
        cx={width / 2}
        cy={50}
        rx={width * 0.8}
        ry={250}
        fill="url(#offlineGreen)"
      />
      <Circle cx={105} cy={225} r={125} fill="url(#offlineGold)" />
    </Svg>
  );
}
