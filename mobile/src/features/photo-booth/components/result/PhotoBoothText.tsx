import { useCallback } from "react";

import { Image, StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getCustomFontStyle } from "@/design-system/tokens/fonts";
import { textStyles } from "@/design-system/tokens/text";
import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

export function PhotoBoothText({
  collage
}: {
  collage?: "column" | "grid" | "row" | "single";
}) {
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
  const onPhoto = activeBackgroundUri !== null;

  const hexToRgb = useCallback((hex: string) => {
    const [r, g, b] = hex
      .match(/\w\w/g)
      ?.map((x: string) => parseInt(x, 16)) || [0, 0, 0];
    return { r, g, b };
  }, []);

  const getTextColor = useCallback(
    (backgroundColor: string) => {
      const rgb = hexToRgb(backgroundColor);
      const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
      return brightness > 128 ? "black" : "white";
    },
    [hexToRgb]
  );

  const getFontStyle = useCallback(
    (font: string, fontSizeString: string) => {
      let fontSize = parseInt(fontSizeString);
      if (collage === "column") {
        fontSize /= 4;
      }

      if (collage === "grid" || collage === "single") {
        fontSize /= 1.5;
      }

      return getCustomFontStyle(font, fontSize);
    },
    [collage]
  );

  const getTextStyle = useCallback(
    (font: string, fontSizeString: string) => {
      return {
        ...getFontStyle(font, fontSizeString),
        marginVertical: collage === "column" ? 1.6 : 6,
        color: textColor
      };
    },
    [collage, textColor, getFontStyle]
  );

  const getWatermarkContainerStyle = useCallback(() => {
    return {
      marginTop: collage === "column" ? 3.3 : 10,
      gap: collage === "column" ? 1.6 : 6
    };
  }, [collage]);

  const getWatermarkStyle = useCallback(() => {
    return {
      height: collage === "column" ? 6.6 : 15,
      width: collage === "column" ? 6.6 : 15,
      borderRadius: collage === "column" ? 1.6 : 3
    };
  }, [collage]);

  const getWatermarkPillStyle = useCallback(() => {
    const column = collage === "column";
    return {
      borderRadius: column ? 3 : 8,
      paddingHorizontal: column ? 1.6 : 4,
      paddingVertical: column ? 0.8 : 2,
      shadowRadius: column ? 1.5 : 4
    };
  }, [collage]);

  const getWatermarkTextStyle = useCallback(() => {
    return {
      fontSize:
        collage === "column"
          ? textStyles.body.fontSize / 3
          : textStyles.body.fontSize / 1.5,
      letterSpacing: collage === "column" ? 0.5 : 1.5
    };
  }, [collage]);

  return (
    <View
      style={
        collage === "column" || collage === "grid" || collage === "single"
          ? styles.columnContainer
          : undefined
      }
    >
      <View style={styles.textContainer}>
        {title && (
          <Text
            style={[
              getFontStyle(customTitleFont, customTitleFontSize.toString()),
              styles.title,
              collage === "column"
                ? styles.titleMarginColumn
                : styles.titleMarginDefault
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
              getTextStyle(
                customSubTitleFont,
                customSubTitleFontSize.toString()
              ),
              styles.subtitle
            ]}
            adjustsFontSizeToFit
          >
            {subTitle}
          </Text>
        )}
      </View>
      {!removeWatermark && (
        <View
          style={[
            styles.watermarkContainer,
            getWatermarkContainerStyle(),
            onPhoto && [styles.watermarkPill, getWatermarkPillStyle()]
          ]}
        >
          <Image
            source={require("@/assets/logos/eventful-logo.png")}
            style={[styles.watermarkImage, getWatermarkStyle()]}
          />

          <Text
            type="body"
            style={[
              styles.watermarkText,
              getWatermarkTextStyle(),
              { color: onPhoto ? colors.darkGray : getTextColor(frameColor) }
            ]}
          >
            Eventful App
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  columnContainer: {
    alignSelf: "stretch",
    width: "100%"
  },
  subtitle: {
    flexWrap: "wrap",
    textAlign: "center",
    textTransform: "none",
    width: "100%"
  },
  textContainer: {
    alignItems: "center"
  },
  title: {
    alignSelf: "center",
    flexWrap: "wrap",
    textAlign: "center",
    textTransform: "none",
    width: "100%"
  },
  titleMarginColumn: {
    marginTop: 1.6
  },
  titleMarginDefault: {
    marginTop: 15
  },
  watermarkContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "flex-start",
    marginTop: 12
  },
  watermarkImage: {
    borderRadius: 6,
    height: 24,
    width: 24
  },
  watermarkPill: {
    alignSelf: "flex-start",
    backgroundColor: colors.whiteTransparent,
    elevation: 1,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08
  },
  watermarkText: {
    fontSize: 10,
    textAlign: "left"
  }
});
