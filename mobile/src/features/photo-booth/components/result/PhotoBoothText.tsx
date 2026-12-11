import { Image, StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getCustomFontStyle } from "@/design-system/tokens/fonts";
import { textStyles } from "@/design-system/tokens/text";
import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import type { TextCollage } from "../customise/collageGeometry";
import { useCollageUnit } from "./collageScale";

const FONT_DIVISOR: Record<TextCollage, number> = {
  column: 4,
  grid: 1.5,
  row: 1,
  single: 1.5
};

function getContrastColor(hex: string) {
  const [r, g, b] = hex.match(/\w\w/g)?.map((x) => parseInt(x, 16)) ?? [
    0, 0, 0
  ];
  return (r * 299 + g * 587 + b * 114) / 1000 > 128 ? "black" : "white";
}

export function PhotoBoothText({ collage = "row" }: { collage?: TextCollage }) {
  const {
    title,
    subTitle,
    frameColor,
    textColor,
    removeWatermark,
    customTitleFont,
    customTitleFontSize,
    customSubTitleFont,
    customSubTitleFontSize
  } = usePhotoBoothSettings();
  const { activeBackgroundUri } = usePhotoBoothBackground();
  const unit = useCollageUnit();
  const onPhoto = activeBackgroundUri !== null;
  const column = collage === "column";
  const size = (columnValue: number, defaultValue: number) =>
    (column ? columnValue : defaultValue) * unit;
  const pillRadius = size(3, 8);

  const fontStyle = (font: string, fontSize: number) => ({
    ...getCustomFontStyle(
      font,
      (Math.trunc(fontSize) / FONT_DIVISOR[collage]) * unit
    ),
    letterSpacing: unit
  });

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        {title && (
          <Text
            style={[
              fontStyle(customTitleFont, customTitleFontSize),
              styles.centered,
              { marginTop: size(1.6, 15) }
            ]}
            color={textColor}
            adjustsFontSizeToFit
          >
            {title}
          </Text>
        )}
        {subTitle && (
          <Text
            style={[
              fontStyle(customSubTitleFont, customSubTitleFontSize),
              styles.centered,
              { marginVertical: size(1.6, 6) }
            ]}
            color={textColor}
            adjustsFontSizeToFit
          >
            {subTitle}
          </Text>
        )}
      </View>
      {!removeWatermark && (
        <View
          style={[
            { marginTop: size(3.3, 10) },
            onPhoto && [
              styles.watermarkPill,
              {
                borderRadius: pillRadius,
                shadowOffset: { width: 0, height: unit },
                shadowRadius: size(1.5, 4)
              }
            ]
          ]}
        >
          <View
            style={[
              styles.watermarkContainer,
              { gap: size(1.6, 6) },
              onPhoto && { borderRadius: pillRadius }
            ]}
          >
            <Image
              source={require("@/assets/logos/eventful-logo.png")}
              style={{
                borderRadius: size(1.6, 3),
                height: size(6.6, 15),
                width: size(6.6, 15)
              }}
            />
            <Text
              type="body"
              color={onPhoto ? colors.darkGray : getContrastColor(frameColor)}
              style={{
                fontSize: size(
                  textStyles.body.fontSize / 3,
                  textStyles.body.fontSize / 1.5
                ),
                letterSpacing: size(0.5, 1.5)
              }}
            >
              Eventful App
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignSelf: "center",
    flexWrap: "wrap",
    textAlign: "center",
    textTransform: "none",
    width: "100%"
  },
  container: {
    alignSelf: "stretch",
    width: "100%"
  },
  textContainer: {
    alignItems: "center"
  },
  watermarkContainer: {
    alignItems: "center",
    flexDirection: "row",
    overflow: "hidden"
  },
  watermarkPill: {
    alignSelf: "flex-start",
    backgroundColor: colors.whiteTransparent,
    elevation: 1,
    shadowColor: colors.black,
    shadowOpacity: 0.08
  }
});
