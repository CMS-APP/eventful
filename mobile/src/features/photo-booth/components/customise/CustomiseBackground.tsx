import { useTranslation } from "react-i18next";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Image } from "expo-image";

import type { PhotoBoothStackNavigation } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { shadows } from "@/design-system/tokens/shadows";
import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";
import { getBackgroundUri } from "@/services/photo-booth/backgrounds";

import { CheckBadge } from "./CheckBadge";
import { SelectedBorder } from "./SelectedBorder";

export function CustomiseBackground() {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const { frameColor } = usePhotoBoothSettings();
  const {
    backgroundMode,
    selectedBackground,
    selectPlainBackground,
    selectPhotoBackground
  } = usePhotoBoothBackground();

  const isPhoto = backgroundMode === "photo";

  function openBackgrounds() {
    navigation.navigate("PhotoBoothBackgrounds");
  }

  function handlePhotoPress() {
    if (isPhoto) {
      openBackgrounds();
    } else {
      selectPhotoBackground();
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.item}
        hitSlop={getHitSlop("small")}
        onPress={selectPlainBackground}
      >
        {!isPhoto && <SelectedBorder />}
        {!isPhoto && <CheckBadge />}
        <View style={[styles.thumbnail, { backgroundColor: frameColor }]} />
        <View style={styles.labels}>
          <Text type="body" style={styles.label}>
            {t("photoBooth.customiseBackground.plain")}
          </Text>
          <Text type="body" color={colors.darkGray} style={styles.subLabel}>
            {t("photoBooth.colorButton.frameColor")}
          </Text>
        </View>
      </TouchableOpacity>

      {selectedBackground ? (
        <TouchableOpacity
          style={styles.item}
          hitSlop={getHitSlop("small")}
          onPress={handlePhotoPress}
        >
          {isPhoto && <SelectedBorder />}
          {isPhoto && <CheckBadge />}
          <Image
            source={{ uri: getBackgroundUri(selectedBackground) }}
            contentFit="cover"
            style={[styles.thumbnail, styles.photoThumbnail]}
          />
          <View style={styles.labels}>
            <Text type="body" style={styles.label}>
              {t("photoBooth.customiseBackground.yourPhoto")}
            </Text>
            <TouchableOpacity
              onPress={openBackgrounds}
              hitSlop={getHitSlop("medium")}
            >
              <Text
                type="body"
                color={colors.primary}
                style={[styles.subLabel, styles.changeLabel]}
              >
                {t("photoBooth.customiseBackground.change")}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.item, styles.uploadItem]}
          hitSlop={getHitSlop("small")}
          onPress={openBackgrounds}
        >
          <View style={[styles.thumbnail, styles.uploadThumbnail]}>
            <FontAwesome5 name="plus" size={16} color={colors.primary} />
          </View>
          <View style={styles.labels}>
            <Text
              type="body"
              color={colors.primary}
              style={[styles.label, styles.uploadLabel]}
            >
              {t("photoBooth.customiseBackground.yourPhoto")}
            </Text>
            <Text type="body" color={colors.darkGray} style={styles.subLabel}>
              {t("photoBooth.customiseBackground.uploadFromLibrary")}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  changeLabel: {
    textDecorationLine: "underline"
  },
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
    flexDirection: "row",
    gap: 12,
    height: 86,
    paddingHorizontal: 14
  },
  label: {
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  labels: {
    flexShrink: 1,
    gap: 2
  },
  photoThumbnail: {
    borderWidth: 0
  },
  subLabel: {
    fontSize: 9,
    letterSpacing: 0.5,
    textTransform: "none"
  },
  thumbnail: {
    borderColor: colors.lightGray,
    borderRadius: 4,
    borderWidth: 1,
    height: 52,
    width: 40
  },
  uploadItem: {
    borderColor: colors.primaryTint2,
    borderStyle: "dashed",
    borderWidth: 2,
    elevation: 0,
    shadowOpacity: 0
  },
  uploadLabel: {
    fontFamily: "poppinsMedium"
  },
  uploadThumbnail: {
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderWidth: 0,
    justifyContent: "center"
  }
});
