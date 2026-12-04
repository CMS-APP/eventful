import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { Screen } from "@/components/screen/Screen";
import { colors } from "@/design-system/tokens/colors";

import { GalleryEventList } from "../components/gallery/GalleryEventList";

export function PhotoBoothGallery() {
  const { t } = useTranslation();
  return (
    <Screen
      contentConfig={{ tabBarPresent: true }}
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("photoBooth.shared.photoBooth"),
          subTitle: t("photoBooth.gallery.subtitle"),
          icon: "cloud",
          color: colors.white,
          accountButton: false,
          backgroundColor: colors.primary,
          backAction: true
        }
      }}
    >
      <View style={styles.container}>
        <GalleryEventList />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 52
  }
});
