import { useTranslation } from "react-i18next";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { shadows } from "@/design-system/tokens/shadows";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { CheckBadge } from "./CheckBadge";
import { CollageDiagram, type CollageOption } from "./CollageDiagram";
import { SelectedBorder } from "./SelectedBorder";

const COLLAGE_OPTIONS: CollageOption[] = [
  {
    style: "single",
    columns: 1,
    rows: 1
  },
  {
    style: "column",
    columns: 1,
    rows: 3
  },
  {
    style: "row",
    columns: 3,
    rows: 1
  },
  {
    style: "square",
    columns: 2,
    rows: 2
  }
];

export function CustomiseCollage() {
  const { t } = useTranslation();
  const { collageStyle, setCollageStyle } = usePhotoBoothSettings();

  return (
    <View style={styles.container}>
      {COLLAGE_OPTIONS.map((option) => (
        <TouchableOpacity
          key={option.style}
          style={styles.item}
          onPress={() => setCollageStyle(option.style)}
          hitSlop={getHitSlop("medium")}
        >
          {collageStyle === option.style && <SelectedBorder />}
          {collageStyle === option.style && <CheckBadge />}
          <CollageDiagram {...option} />
          <Text type="body" color={colors.black} style={styles.label}>
            {t(`photoBooth.customiseCollage.styles.${option.style}`)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10
  },
  item: {
    ...shadows.lightShadow,
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: 16,
    borderWidth: 0.5,
    flex: 1,
    gap: 6,
    paddingHorizontal: 4,
    paddingVertical: 10
  },
  label: {
    fontSize: 9,
    letterSpacing: 1,
    textAlign: "center",
    textTransform: "uppercase"
  }
});
