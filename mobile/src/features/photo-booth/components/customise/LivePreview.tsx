import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";

import { formatCollageSize } from "../result/collageScale";
import { AnimatedPreviewCollage } from "./AnimatedPreviewCollage";
import { TemplateButton } from "./TemplateButton";

const PREVIEW_HEIGHT = 300;
const PREVIEW_PADDING = 16;
const FOOTER_HEIGHT = 44;

export function LivePreview() {
  const { collageSize } = usePhotoBoothBackground();

  return (
    <View style={styles.container}>
      <AnimatedPreviewCollage
        horizontalPadding={48 + PREVIEW_PADDING * 2}
        maxHeight={PREVIEW_HEIGHT - PREVIEW_PADDING - FOOTER_HEIGHT}
      />

      <View style={styles.footer}>
        <Text type="footnote" color={colors.darkGray}>
          {collageSize ? formatCollageSize(collageSize) : ""}
        </Text>
        <TemplateButton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderRadius: radius.large,
    height: PREVIEW_HEIGHT,
    paddingBottom: FOOTER_HEIGHT,
    paddingHorizontal: PREVIEW_PADDING,
    paddingTop: PREVIEW_PADDING
  },
  footer: {
    alignItems: "center",
    bottom: 0,
    flexDirection: "row",
    height: FOOTER_HEIGHT,
    justifyContent: "space-between",
    left: 18,
    position: "absolute",
    right: 6
  }
});
