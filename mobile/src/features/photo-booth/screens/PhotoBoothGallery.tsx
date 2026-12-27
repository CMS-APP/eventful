import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";

import { GalleryEventList } from "../components/gallery/GalleryEventList";

export function PhotoBoothGallery() {
  const { t } = useTranslation();
  return (
    <Screen
      header={
        <RootHeader
          title={t("photoBooth.shared.photoBooth")}
          subTitle={t("photoBooth.gallery.subtitle")}
          icon="cloud"
          back={true}
        />
      }
    >
      <View style={styles.container}>
        <GalleryEventList />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingHorizontal: 24
  }
});
