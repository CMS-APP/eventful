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
      return "Uploaded";
    } else if (photo.type === "local") {
      return "On Device";
    } else if (photo.type === "both") {
      return "Sycnded";
    }
  }

  const subTitle = getSubTitle();

  const handleShare = useCallback(() => {
    const source = photo.url ?? photo.uri;
    if (!source?.trim()) {
      Alert.alert("Share", "No image is available to share.");
      return;
    }
    trackPhotoBoothPhotoShared();
    void sharePhoto(source);
  }, [photo]);

  const handleDelete = useCallback(async () => {
    if (!isOnline && photo.type !== "local") {
      showWarningToast("Connect to the internet to delete uploaded photos");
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
        showWarningToast("Photo deletion cancelled");
        return;
      }
      log(`Error deleting photo: ${error} ${JSON.stringify(photo)}`, "error");
      showErrorToast("Error Deleting Photo");
    }
  }, [navigation, userId, photo, isOnline]);

  const deletePhotoAlert = useCallback(() => {
    showOptionsAlert(
      "Delete Photo",
      "Are you sure you want to delete this photo?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: handleDelete }
      ]
    );
  }, [handleDelete]);

  const handlePhotoPress = useCallback(() => {
    showOptionsAlert("Photo Booth Photo", "Choose an action", [
      {
        text: "Share",
        onPress: handleShare
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: deletePhotoAlert
      },
      { text: "Cancel", style: "cancel" }
    ]);
  }, [handleShare, deletePhotoAlert]);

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
      showErrorToast("Error Downloading Photo");
    } finally {
      setDownloading(false);
    }
  }, [photo, userId, isOnline]);

  return (
    <Screen
      contentConfig={{ tabBarPresent: true }}
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: "Photo Booth Photo",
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
                ? "Connect to upload"
                : premium
                  ? isUploadingGlobal && !uploading
                    ? "Waiting for other upload..."
                    : "Upload"
                  : "Upgrade to upload"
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
            text={isOnline ? "Download" : "Connect to download"}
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
