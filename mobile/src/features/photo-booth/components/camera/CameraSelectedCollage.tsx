import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { CameraCollageDiagram } from "./CameraCollageDiagram";
import { CustomiseCollageModal } from "./CustomiseCollageModal";

const COLLAGE_STYLE_LABEL_KEYS: Record<string, string> = {
  single: "photoBooth.selectedCollage.singleStyle",
  column: "photoBooth.selectedCollage.columnStyle",
  row: "photoBooth.selectedCollage.rowStyle",
  square: "photoBooth.selectedCollage.squareStyle"
};

export function CameraSelectedCollage({
  show,
  setShow
}: {
  show: boolean;
  setShow: (show: boolean) => void;
}) {
  const { t } = useTranslation();
  const { collageStyle } = usePhotoBoothSettings();
  let photoCount = 4;
  if (collageStyle === "row" || collageStyle === "column") {
    photoCount = 3;
  }
  if (collageStyle === "single") {
    photoCount = 1;
  }

  const isColumnStyle = collageStyle === "column";

  const textBlock = (
    <View
      style={[styles.textContainer, isColumnStyle && styles.textContainerRow]}
    >
      <Text type="subHeader" color={colors.white}>
        {COLLAGE_STYLE_LABEL_KEYS[collageStyle]
          ? t(COLLAGE_STYLE_LABEL_KEYS[collageStyle])
          : collageStyle}
      </Text>
      <Text type="body" color={colors.lightGray}>
        {t("photoBooth.selectedCollage.photosTotal", { count: photoCount })}
      </Text>
    </View>
  );

  return (
    <>
      <View style={[styles.headerRow, isColumnStyle && styles.headerRowWide]}>
        <View style={styles.collageBoxContainer}>
          <CameraCollageDiagram collageStyle={collageStyle} />
        </View>

        {isColumnStyle && textBlock}
      </View>
      {!isColumnStyle && textBlock}

      <CustomiseCollageModal show={show} setShow={setShow} />
    </>
  );
}

const styles = StyleSheet.create({
  collageBoxContainer: {
    alignSelf: "center",
    backgroundColor: colors.lightGray,
    borderRadius: 2,
    padding: 2
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  headerRowWide: {
    flex: 1,
    justifyContent: "center"
  },
  textContainer: {
    alignItems: "center"
  },
  textContainerRow: {
    alignItems: "flex-start",
    justifyContent: "center"
  }
});
