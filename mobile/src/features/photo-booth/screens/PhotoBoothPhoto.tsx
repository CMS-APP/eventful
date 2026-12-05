import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { Alert, StyleSheet, View } from "react-native";

import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useNetwork } from "@/app/context/network/NetworkContext";
import { usePhotoBoothUpload } from "@/app/context/photoBoothUpload/PhotoBoothUploadContext";
import {
  AppStackParamList,
  PhotoBoothStackNavigation,
  PhotoBoothStackParamList
} from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Button } from "@/design-system/components/buttons/Button";
import { colors } from "@/design-system/tokens/colors";
import { trackPhotoBoothPhotoShared } from "@/services/analytics/events";
import {
  deletePhotoCloud,
  downloadCloudPhoto
} from "@/services/photo-booth/cloudPhotos";
import {
  PhotoDeletionCancelledError,
  deletePhotoLocally,
  sharePhoto
} from "@/services/photo-booth/localPhotos";
import { UserState } from "@/store/UserSlice";
import { showOptionsAlert } from "@/utils/alertModal";
import { log } from "@/utils/logging";
import { showErrorToast, showWarningToast } from "@/utils/toast";

import { GalleryPhotoItem } from "../components/gallery/GalleryPhotoItem";

export function PhotoBoothPhoto() {
  const { t } = useTranslation();
  const { photo: initialPhoto } =
    useRoute<RouteProp<PhotoBoothStackParamList, "PhotoBoothPhoto">>().params;
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const appNavigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const userId = useSelector((state: UserState) => state.uid);
  const premium = useSelector((state: UserState) => state.premium);
  const { isOnline } = useNetwork();

  const [photo, setPhoto] = useState(initialPhoto);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { queueUpload, isUploading: isUploadingGlobal } = usePhotoBoothUpload();

  function getSubTitle() {
    if (photo.type === "cloud") {
      return t("photoBooth.photo.statusUploaded");
    } else if (photo.type === "local") {
      return t("photoBooth.photo.statusOnDevice");
    } else if (photo.type === "both") {
      return t("photoBooth.photo.statusSynced");
    }
  }

  const subTitle = getSubTitle();

  const handleShare = useCallback(() => {
    const source = photo.url ?? photo.uri;
    if (!source?.trim()) {
      Alert.alert(t("common.share"), t("photoBooth.photo.noImageToShare"));
      return;
    }
    trackPhotoBoothPhotoShared();
    void sharePhoto(source);
  }, [photo, t]);

  const handleDelete = useCallback(async () => {
    if (!isOnline && photo.type !== "local") {
      showWarningToast(t("photoBooth.photo.connectToDeleteUploaded"));
      return;
    }

    try {
      if (photo.type === "local" || photo.type === "both") {
        await deletePhotoLocally(photo);
      }
      if (photo.type === "cloud" || photo.type === "both") {
        await deletePhotoCloud(photo, userId);
      }
      navigation.goBack();
    } catch (error) {
      if (error instanceof PhotoDeletionCancelledError) {
        showWarningToast(t("photoBooth.photo.deletionCancelled"));
        return;
      }
      log(`Error deleting photo: ${error} ${JSON.stringify(photo)}`, "error");
      showErrorToast(t("photoBooth.photo.errorDeletingPhoto"));
    }
  }, [navigation, userId, photo, isOnline, t]);

  const deletePhotoAlert = useCallback(() => {
    showOptionsAlert(
      t("photoBooth.photo.deletePhotoTitle"),
      t("photoBooth.photo.deletePhotoMessage"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: handleDelete
        }
      ]
    );
  }, [handleDelete, t]);

  const handlePhotoPress = useCallback(() => {
    showOptionsAlert(
      t("photoBooth.photo.title"),
      t("photoBooth.photo.chooseAction"),
      [
        {
          text: t("common.share"),
          onPress: handleShare
        },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: deletePhotoAlert
        },
        { text: t("common.cancel"), style: "cancel" }
      ]
    );
  }, [handleShare, deletePhotoAlert, t]);

  const handleUpload = useCallback(async () => {
    if (!isOnline) return;

    if (!premium) {
      appNavigation.navigate("Paywall", { type: "Premium" });
      return;
    }

    if (isUploadingGlobal) return;

    try {
      setUploading(true);
      const { succeeded } = await queueUpload(userId, photo.eventTitle, [
        photo
      ]);
      if (succeeded[0]) {
        setPhoto(succeeded[0]);
      }
    } finally {
      setUploading(false);
    }
  }, [
    photo,
    userId,
    premium,
    appNavigation,
    queueUpload,
    isUploadingGlobal,
    isOnline
  ]);

  const handleDownload = useCallback(async () => {
    if (!isOnline) return;

    try {
      setDownloading(true);
      await downloadCloudPhoto(photo, userId);
      setPhoto({ ...photo, type: "both" });
    } catch (error) {
      log(`Error Downloading Photo: ${error}`, "error");
      showErrorToast(t("photoBooth.photo.errorDownloadingPhoto"));
    } finally {
      setDownloading(false);
    }
  }, [photo, userId, isOnline, t]);

  return (
    <Screen
      contentConfig={{ tabBarPresent: true }}
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("photoBooth.photo.title"),
          subTitle: subTitle,
          icon: "image",
          color: colors.white,
          accountButton: false,
          backgroundColor: colors.primary,
          backAction: true
        }
      }}
    >
      <View style={styles.container}>
        <GalleryPhotoItem photo={photo} onPhotoPress={handlePhotoPress} />

        {photo.type === "local" && (
          <Button
            text={
              !isOnline
                ? t("photoBooth.photo.connectToUpload")
                : premium
                  ? isUploadingGlobal && !uploading
                    ? t("photoBooth.photo.waitingForOtherUpload")
                    : t("photoBooth.photo.upload")
                  : t("photoBooth.photo.upgradeToUpload")
            }
            leadingIcon="upload"
            onPress={handleUpload}
            color={colors.primary}
            textColor={colors.white}
            loading={uploading}
            disabled={!isOnline || (premium && isUploadingGlobal)}
          />
        )}

        {photo.type === "cloud" && (
          <Button
            text={t(
              isOnline
                ? "photoBooth.photo.download"
                : "photoBooth.photo.connectToDownload"
            )}
            leadingIcon="download"
            onPress={handleDownload}
            color={colors.primary}
            textColor={colors.white}
            loading={downloading}
            disabled={!isOnline}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
    marginHorizontal: 24,
    paddingTop: 52
  }
});
