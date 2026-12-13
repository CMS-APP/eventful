import { useTranslation } from "react-i18next";

import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Image } from "expo-image";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import type { GalleryPhoto } from "@/types/photoBoothGallery";

const HORIZONTAL_PADDING = 24;

interface PhotoBoothLatestShotsProps {
  shots: GalleryPhoto[];
  locked: boolean;
  onGalleryPress: () => void;
  onShotPress: (photo: GalleryPhoto) => void;
}

export function PhotoBoothLatestShots({
  shots,
  locked,
  onGalleryPress,
  onShotPress
}: PhotoBoothLatestShotsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text type="body" color={colors.primary} style={styles.uppercase}>
          {t("photoBooth.latestShots.title")}
        </Text>
        <TouchableOpacity
          onPress={onGalleryPress}
          disabled={locked}
          hitSlop={getHitSlop("small")}
          style={[styles.galleryButton, locked && styles.disabled]}
        >
          <FontAwesome5 name="images" size={11} color={colors.white} />
          <Text
            type="caption"
            color={colors.white}
            style={[styles.uppercase, styles.galleryText]}
          >
            {t("photoBooth.home.gallery")}
          </Text>
          <FontAwesome5 name="chevron-right" size={9} color={colors.white} />
        </TouchableOpacity>
      </View>

      {shots.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scroll}
          contentContainerStyle={styles.row}
        >
          {shots.map((shot) => (
            <TouchableOpacity
              key={shot.photoId}
              onPress={() => onShotPress(shot)}
              hitSlop={getHitSlop("xSmall")}
            >
              <Image
                source={{ uri: shot.url ?? shot.uri }}
                contentFit="cover"
                style={styles.shot}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text
            type="caption"
            color={colors.primaryTint}
            style={styles.uppercase}
          >
            {t("photoBooth.home.noSessionsYet")}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12
  },
  disabled: {
    opacity: 0.4
  },
  empty: {
    alignItems: "center",
    borderColor: colors.primaryTint2,
    borderRadius: 16,
    borderStyle: "dashed",
    borderWidth: 1,
    height: 98,
    justifyContent: "center"
  },
  galleryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    height: 30,
    paddingHorizontal: 14
  },
  galleryText: {
    fontFamily: "poppinsMedium"
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  row: {
    gap: 10,
    paddingHorizontal: HORIZONTAL_PADDING
  },
  scroll: {
    marginHorizontal: -HORIZONTAL_PADDING
  },
  shot: {
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    height: 98,
    width: 74
  },
  uppercase: {
    letterSpacing: 1,
    textTransform: "uppercase"
  }
});
