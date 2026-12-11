import { useTranslation } from "react-i18next";

import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { shadows } from "@/design-system/tokens/shadows";
import { FilterWrapper } from "@/features/photo-booth/components/customise/FilterWrapper";
import { FILTER_LABEL_KEYS } from "@/features/photo-booth/filters";

import { CheckBadge } from "./CheckBadge";
import { SelectedBorder } from "./SelectedBorder";

const THUMBNAIL_WIDTH = 60;
const THUMBNAIL_HEIGHT = 76;
const CARD_WIDTH = 88;

interface FilterButtonProps {
  filter: string;
  onPress: () => void;
  isSelected: boolean;
}

export function FilterButton({
  filter,
  onPress,
  isSelected
}: FilterButtonProps) {
  const { t } = useTranslation();
  const imageSource = require(`@/assets/backgrounds/welcome-background.png`);
  const needsGrain =
    filter === "Black & White" || filter === "Vintage" || filter === "Polaroid";

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.item}
      hitSlop={getHitSlop("small")}
    >
      {isSelected && <SelectedBorder />}
      <View style={styles.thumbnail}>
        <FilterWrapper
          filter={filter}
          width={THUMBNAIL_WIDTH}
          height={THUMBNAIL_HEIGHT}
          showGrain={needsGrain}
        >
          <Image source={imageSource} style={styles.image} />
        </FilterWrapper>
      </View>
      {isSelected && <CheckBadge />}

      <Text
        type="body"
        color={colors.black}
        style={styles.label}
        numberOfLines={2}
      >
        {t(FILTER_LABEL_KEYS[filter] ?? filter)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  image: {
    height: THUMBNAIL_HEIGHT,
    width: THUMBNAIL_WIDTH
  },
  item: {
    ...shadows.lightShadow,
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.lightGray,
    borderRadius: 16,
    borderWidth: 0.5,
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 12,
    width: CARD_WIDTH
  },
  label: {
    fontSize: 9,
    letterSpacing: 1,
    lineHeight: 12,
    textAlign: "center",
    textTransform: "uppercase"
  },
  thumbnail: {
    borderColor: colors.lightGray,
    borderRadius: 4,
    borderWidth: 1,
    height: THUMBNAIL_HEIGHT,
    overflow: "hidden",
    width: THUMBNAIL_WIDTH
  }
});
