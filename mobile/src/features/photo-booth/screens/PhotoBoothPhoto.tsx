import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { useCallback, useRef, useState } from "react";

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
import { colors } from "@/design-system/tokens/colors";
import { TAB_BAR_HEIGHT } from "@/features/main/components/TabBar";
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
import { PhotoBoothResultsButton } from "../components/result/PhotoBoothResultsButton";

const FOOTER_OFFSET = 28;
const PHOTO_GAP = 16;
const CONTAINER_PADDING_TOP = 52;

export function PhotoBoothPhoto() {
  const { t } = useTranslation();
  const { photo: initialPhoto, shareOnly = false } =
    useRoute<RouteProp<PhotoBoothStackParamList, "PhotoBoothPhoto">>().params;
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const insets = useSafeAreaInsets();
  const containerRef = useRef<View>(null);
  const footerRef = useRef<View>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const [photoMaxHeight, setPhotoMaxHeight] = useState<number | undefined>();

  const measureAvailableHeight = useCallback(() => {
    containerRef.current?.measureInWindow((_x, containerY) => {
      footerRef.current?.measureInWindow((_fx, footerY) => {
        if (footerY > containerY) {
          setPhotoMaxHeight(
            footerY - containerY - CONTAINER_PADDING_TOP - PHOTO_GAP
          );
        }
      });
    });
  }, []);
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
    <View style={styles.root}>
      <Screen
        contentConfig={{
          tabBarPresent: true,
          paddingBottom: footerHeight + FOOTER_OFFSET + PHOTO_GAP
        }}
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
        <View
          ref={containerRef}
          style={styles.container}
          onLayout={measureAvailableHeight}
        >
          <GalleryPhotoItem photo={photo} maxHeight={photoMaxHeight} />
        </View>
      </Screen>

      <View
        ref={footerRef}
        style={[
          styles.footer,
          { bottom: TAB_BAR_HEIGHT + insets.bottom + FOOTER_OFFSET }
        ]}
        pointerEvents="box-none"
        onLayout={(event) => {
          setFooterHeight(event.nativeEvent.layout.height);
          measureAvailableHeight();
        }}
      >
        <PhotoBoothResultsButton
          onPress={handleShare}
          icon="share-alt"
          title={t("common.share")}
          color={colors.primary}
          textColor={colors.white}
        />

        {!shareOnly && photo.type === "local" && (
          <PhotoBoothResultsButton
            onPress={handleUpload}
            icon="cloud-upload-alt"
            title={t("photoBooth.photo.upload")}
            color={colors.primary}
            textColor={colors.white}
            loading={uploading}
            disabled={!isOnline || (premium && isUploadingGlobal)}
          />
        )}

        {!shareOnly && photo.type === "cloud" && (
          <PhotoBoothResultsButton
            onPress={handleDownload}
            icon="cloud-download-alt"
            title={t("photoBooth.photo.download")}
            color={colors.primary}
            textColor={colors.white}
            loading={downloading}
            disabled={!isOnline}
          />
        )}

        {!shareOnly && (
          <PhotoBoothResultsButton
            onPress={deletePhotoAlert}
            icon="trash"
            title={t("common.delete")}
            color={colors.tertiary}
            textColor={colors.white}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
    marginHorizontal: 24,
    paddingTop: CONTAINER_PADDING_TOP
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    left: 24,
    position: "absolute",
    right: 24
  },
  root: {
    flex: 1
  }
});
