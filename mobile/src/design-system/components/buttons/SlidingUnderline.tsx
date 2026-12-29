import { useEffect, useState } from "react";

import {
  Animated,
  type StyleProp,
  StyleSheet,
  type ViewStyle
} from "react-native";

const DURATION = 200;

interface SlidingUnderlineProps {
  index: number;
  count: number;
  width: number;
  color: string;
  widthRatio?: number;
  style?: StyleProp<ViewStyle>;
}

export function SlidingUnderline({
  index,
  count,
  width,
  color,
  widthRatio = 1,
  style
}: SlidingUnderlineProps) {
  const [translateX] = useState(() => new Animated.Value(0));
  const tabWidth = width / (count || 1);
  const lineWidth = tabWidth * widthRatio;

  useEffect(() => {
    if (index < 0) return;
    Animated.timing(translateX, {
      toValue: index * tabWidth + (tabWidth - lineWidth) / 2,
      duration: DURATION,
      useNativeDriver: true
    }).start();
  }, [index, tabWidth, lineWidth, translateX]);

  return (
    <Animated.View
      style={[
        styles.line,
        { backgroundColor: color, width: lineWidth },
        { transform: [{ translateX }] },
        style
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: 2
  }
});
