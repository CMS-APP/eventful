import { Platform } from "react-native";

export type TextType =
  | "title"
  | "header"
  | "subHeader"
  | "body"
  | "paragraph"
  | "caption"
  | "footnote";

export type TextStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight?: number;
  textAlign?: "center" | "left" | "right";
  textTransform?: "uppercase" | "lowercase" | "capitalize";
  letterSpacing?: number;
  top?: number;
};
const defaultText: Record<TextType, TextStyle> = {
  title: {
    fontFamily: "playfairRegular",
    fontSize: 36,
    lineHeight: 40,
    textAlign: "center"
  },
  header: {
    fontFamily: "playfairRegular",
    fontSize: 24,
    lineHeight: 28,
    textAlign: "center",
    top: Platform.OS === "android" ? -2 : 0
  },
  subHeader: {
    fontFamily: "poppinsMedium",
    textTransform: "uppercase",
    fontSize: 16,
    letterSpacing: 1
  },
  body: {
    fontFamily: "poppinsRegular",
    textTransform: "uppercase",
    fontSize: 12,
    letterSpacing: 1
  },
  paragraph: {
    fontFamily: "poppinsRegular",
    fontSize: 14,
    lineHeight: 20
  },
  caption: {
    fontFamily: "poppinsRegular",
    textTransform: "uppercase",
    fontSize: 10,
    letterSpacing: 1
  },
  footnote: {
    fontFamily: "poppinsRegular",
    textTransform: "uppercase",
    fontSize: 8,
    letterSpacing: 1
  }
};

function getAndroidTextStyle(baseStyle: any = {}) {
  if (Platform.OS === "android") {
    return {
      ...baseStyle,
      includeFontPadding: false,
      textAlignVertical: "center"
    };
  }
  return baseStyle;
}

export const textStyles = Object.fromEntries(
  Object.entries(defaultText).map(([key, style]) => [
    key,
    getAndroidTextStyle(style)
  ])
) as typeof defaultText;
