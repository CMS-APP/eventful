import Svg, { Path } from "react-native-svg";

import { StyleProp, ViewStyle } from "react-native";

type ArcProps = {
  size: number;
  color: string;
  variant: "topLeft" | "bottomRight";
  style?: StyleProp<ViewStyle>;
};

export function Arc({ size, color, variant, style }: ArcProps) {
  const d =
    variant === "topLeft"
      ? `M0 0 H${size} A${size} ${size} 0 0 0 0 ${size} Z`
      : `M${size} ${size} H0 A${size} ${size} 0 0 0 ${size} 0 Z`;

  return (
    <Svg width={size} height={size} style={style}>
      <Path d={d} fill={color} />
    </Svg>
  );
}
