import { useTranslation } from "react-i18next";

import type { Ref } from "react";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

import { PhotoBoothText } from "../result/PhotoBoothText";
import {
  type CollageSize,
  CollageUnitContext,
  formatCollageSize
} from "../result/collageScale";
import type { CollageGeometry } from "./collageGeometry";

type BackgroundTemplateProps = {
  ref?: Ref<View>;
  geometry: CollageGeometry;
  size: CollageSize;
  unit: number;
};

export function BackgroundTemplate({
  ref,
  geometry,
  size,
  unit
}: BackgroundTemplateProps) {
  const { t } = useTranslation();
  const { padding, slots, visibleSlots, textTop, textCollage } = geometry;
  const width = size.width * unit;
  const height = size.height * unit;
  const textWidth = width - padding * 2;
  const textHeight = height - textTop - padding;
  const footnoteSize = Math.max(padding * 0.4, 2.5 * unit);
  const borderWidth = unit;

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[styles.frame, { height, width }]}
    >
      {slots.slice(0, visibleSlots).map((rect, slot) => {
        const labelSize = Math.min(rect.width, rect.height) / 14;
        return (
          <View
            key={slot}
            style={[
              styles.slot,
              {
                borderWidth,
                gap: labelSize / 2,
                height: rect.height,
                left: rect.x,
                top: rect.y,
                width: rect.width
              }
            ]}
          >
            <FontAwesome5
              name="camera"
              size={labelSize * 2.2}
              color={colors.primaryTint2}
            />
            <Text
              type="caption"
              color={colors.primaryTint3}
              style={{ fontSize: labelSize, letterSpacing: labelSize / 8 }}
            >
              {t("photoBooth.template.photo", { number: slot + 1 })}
            </Text>
          </View>
        );
      })}

      <View
        style={[
          styles.textArea,
          {
            borderWidth,
            height: textHeight,
            left: padding,
            top: textTop,
            width: textWidth
          }
        ]}
      >
        <CollageUnitContext.Provider value={unit}>
          <PhotoBoothText collage={textCollage} />
        </CollageUnitContext.Provider>
      </View>

      <Text
        type="footnote"
        color={colors.secondaryDark}
        style={[
          styles.textTag,
          {
            fontSize: footnoteSize,
            left: padding + footnoteSize,
            lineHeight: footnoteSize * 1.4,
            paddingHorizontal: footnoteSize / 2,
            top: textTop - footnoteSize * 0.7
          }
        ]}
      >
        {t("photoBooth.template.yourText")}
      </Text>

      <Text
        type="footnote"
        color={colors.darkGray}
        style={[
          styles.sizeLabel,
          {
            bottom: (padding - footnoteSize * 1.4) / 2,
            fontSize: footnoteSize,
            lineHeight: footnoteSize * 1.4,
            right: padding
          }
        ]}
      >
        {t("photoBooth.template.sizeLabel", { size: formatCollageSize(size) })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.white,
    overflow: "hidden"
  },
  sizeLabel: {
    position: "absolute"
  },
  slot: {
    alignItems: "center",
    borderColor: colors.primaryTint2,
    borderStyle: "dashed",
    justifyContent: "center",
    position: "absolute"
  },
  textArea: {
    borderColor: colors.secondaryDark,
    borderStyle: "dashed",
    position: "absolute"
  },
  textTag: {
    backgroundColor: colors.white,
    position: "absolute"
  }
});
