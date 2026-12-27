import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";

import { useFocusRefresh } from "@/app/hooks/useFocusRefresh";
import {
  PhotoBoothStackNavigation,
  PhotoBoothStackParamList
} from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { colors } from "@/design-system/tokens/colors";
import { getEvent } from "@/services/photo-booth/events";
import { UserState } from "@/store/UserSlice";
import { GalleryEvent, GalleryPhoto } from "@/types/photoBoothGallery";
import { isValidUserId } from "@/utils/userId";

import { GalleryPhotoItem } from "../components/gallery/GalleryPhotoItem";
import { UploadProgress } from "../components/gallery/UploadProgress";

export function PhotoBoothEventGallery() {
  const { t } = useTranslation();
  const { event: initialEvent } =
    useRoute<RouteProp<PhotoBoothStackParamList, "PhotoBoothEventGallery">>()
      .params;
  const userId = useSelector((state: UserState) => state.uid);
  const navigation = useNavigation<PhotoBoothStackNavigation>();

  const [event, setEvent] = useState<GalleryEvent>(initialEvent);

  const refreshEvent = useCallback(
    async (event: GalleryEvent) => {
      if (!isValidUserId(userId)) return;

      const newEvent = await getEvent(userId, event.eventTitle);
      if (!newEvent) {
        navigation.goBack();
        return;
      }
      setEvent(newEvent);
    },
    [userId, navigation]
  );

  const handlePhotoPress = useCallback(
    (photo: GalleryPhoto) => {
      navigation.navigate("PhotoBoothPhoto", { photo });
    },
    [navigation]
  );

  const refreshCurrentEvent = useCallback(() => {
    void refreshEvent(initialEvent);
  }, [refreshEvent, initialEvent]);

  useFocusRefresh(refreshCurrentEvent);

  return (
    <Screen
      contentConfig={{ tabBarPresent: true }}
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("photoBooth.shared.photoBooth"),
          subTitle: event.eventTitle,
          icon: "folder",
          color: colors.white,
          accountButton: false,
          backgroundColor: colors.primary,
          backAction: true
        }
      }}
    >
      <View style={styles.container}>
        <UploadProgress event={event} refreshEvent={refreshEvent} />

        {event.photos.map((photo) => (
          <GalleryPhotoItem
            key={photo.storageId ?? photo.photoId}
            photo={photo}
            onPhotoPress={handlePhotoPress}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 52
  }
});
