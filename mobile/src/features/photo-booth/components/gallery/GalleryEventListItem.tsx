import { useTranslation } from "react-i18next";

import { useCallback, useMemo } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { PhotoBoothStackNavigation } from "@/app/navigation";
import { Pill } from "@/design-system/components/feedback/Pill";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { getLatestPhotoTime } from "@/services/photo-booth/events";
import { GalleryEvent } from "@/types/photoBoothGallery";
import { formatDate } from "@/utils/date";

interface GalleryEventListItemProps {
  event: GalleryEvent;
}

type PillVariant = "outline" | "cloud" | "phone";

const PILL_BACKGROUND: Record<PillVariant, string> = {
  outline: colors.transparent,
  cloud: colors.primary,
  phone: colors.secondaryTint
};

const PILL_TEXT_COLOR: Record<PillVariant, string> = {
  outline: colors.primary,
  cloud: colors.white,
  phone: colors.primaryDark
};

function CountPill({
  icon,
  label,
  variant
}: {
  icon: keyof typeof FontAwesome5.glyphMap;
  label: string;
  variant: PillVariant;
}) {
  return (
    <Pill
      icon={icon}
      label={label}
      color={PILL_TEXT_COLOR[variant]}
      backgroundColor={PILL_BACKGROUND[variant]}
      borderColor={variant === "outline" ? colors.primary : undefined}
    />
  );
}

export function GalleryEventListItem({ event }: GalleryEventListItemProps) {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();

  const { eventTitle, photos, date } = event;

  const cloudCount = photos.filter(
    (photo) => photo.type === "cloud" || photo.type === "both"
  ).length;
  const phoneCount = photos.filter(
    (photo) => photo.type === "local" || photo.type === "both"
  ).length;

  const lastPhotoDate = useMemo(() => {
    const latest = getLatestPhotoTime(event);
    return latest > 0 ? new Date(latest) : null;
  }, [event]);

  const firstDateLabel = formatDate(date);
  const lastDateLabel = lastPhotoDate ? formatDate(lastPhotoDate) : "";
  const dateLabel =
    lastDateLabel && lastDateLabel !== firstDateLabel
      ? t("photoBooth.galleryEventListItem.dateRange", {
          start: firstDateLabel,
          end: lastDateLabel
        })
      : firstDateLabel;

  const handlePress = useCallback(() => {
    navigation.navigate("PhotoBoothEventGallery", { event });
  }, [navigation, event]);

  return (
    <TouchableOpacity onPress={handlePress} hitSlop={getHitSlop("medium")}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text type="subHeader" color={colors.black} style={styles.title}>
            {eventTitle}
          </Text>

          <CountPill
            icon="images"
            label={t("photoBooth.galleryEventListItem.photoCount", {
              count: photos.length
            })}
            variant="outline"
          />
        </View>

        {dateLabel !== eventTitle && (
          <Text type="caption" color={colors.gray}>
            {dateLabel}
          </Text>
        )}

        <Divider />

        <View style={styles.bottomRow}>
          <View style={styles.pillRow}>
            {cloudCount > 0 && (
              <CountPill
                icon="cloud"
                label={t("photoBooth.galleryEventListItem.cloudCount", {
                  number: cloudCount
                })}
                variant="cloud"
              />
            )}
            {phoneCount > 0 && (
              <CountPill
                icon="mobile-alt"
                label={t("photoBooth.galleryEventListItem.phoneCount", {
                  number: phoneCount
                })}
                variant="phone"
              />
            )}
          </View>

          <FontAwesome5 name="chevron-right" size={14} color={colors.gray} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bottomRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  container: {
    ...card.small,
    gap: 8,
    padding: 16
  },
  pillRow: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  title: {
    flexShrink: 1
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  }
});
