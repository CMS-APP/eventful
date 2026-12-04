import { useTranslation } from "react-i18next";
import { captureRef } from "react-native-view-shot";

import { type RefObject, useEffect, useRef, useState } from "react";

import { Alert, StyleSheet, View } from "react-native";

import { NavigationProp, useNavigation } from "@react-navigation/native";

import { PhotoResult } from "expo-camera";
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library/legacy";

import type { PhotoBoothStackParamList } from "@/app/navigation";
import { colors } from "@/design-system/tokens/colors";
import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSession } from "@/features/photo-booth/context/session/PhotoBoothSessionContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";
import {
  trackPhotoBoothPhotoSaved,
  trackPhotoBoothPhotoShared
} from "@/services/analytics/events";
import {
  savePhotoDataLocally,
  sharePhoto
} from "@/services/photo-booth/localPhotos";
import {
  isOutOfStorageError,
  saveIndividualPhoto
} from "@/services/photo-booth/photos";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { PhotoBoothResultsButton } from "./PhotoBoothResultsButton";
import { type CollageSize, getCollageCaptureOptions } from "./collageScale";

export function PhotoBoothResultsButtons({
  viewRef,
  captureSize
}: {
  viewRef: RefObject<View | null>;
  captureSize: CollageSize | null;
}) {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<PhotoBoothStackParamList>>();

  const { photos, setPhotos } = usePhotoBoothCamera();
  const { linkedEventId } = usePhotoBoothSession();
  const {
    title,
    subTitle,
    flipPhotosHorizontally,
    setFlipPhotosHorizontally,
    saveIndividualPhotos,
    autoSave
  } = usePhotoBoothSettings();
  const [loading, setLoading] = useState(false);
  const captureSizeRef = useRef(captureSize);

  useEffect(() => {
    captureSizeRef.current = captureSize;
  }, [captureSize]);

  const handleRetake = () => {
    setPhotos([]);
    navigation.goBack();
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      if (!viewRef.current) {
        Alert.alert(
          t("common.error"),
          t("photoBooth.resultsButtons.nothingToSave")
        );
        return;
      }

      if (saveIndividualPhotos) {
        for (const photo of photos) {
          await saveIndividualPhoto(photo as PhotoResult);
        }
      }

      const capturedUri = await captureRef(
        viewRef.current,
        getCollageCaptureOptions(captureSizeRef.current)
      );

      const cacheDir = FileSystem.cacheDirectory;
      const destUri = `${cacheDir}photo-booth-${Date.now()}.png`;
      await FileSystem.copyAsync({ from: capturedUri, to: destUri });
      const combinedAsset = await MediaLibrary.createAssetAsync(destUri);

      await savePhotoDataLocally(
        combinedAsset.id,
        title,
        subTitle,
        new Date(),
        combinedAsset.uri,
        linkedEventId
      );

      trackPhotoBoothPhotoSaved();
      Alert.alert(
        t("photoBooth.resultsButtons.photoSavedTitle"),
        t("photoBooth.resultsButtons.photoSavedMessage")
      );
    } catch (error) {
      if (isOutOfStorageError(error)) {
        log("Error saving photo: device is out of storage", "error");
        showErrorToast(t("photoBooth.resultsButtons.outOfStorage"));
      } else {
        Alert.alert(
          t("common.error"),
          t("photoBooth.resultsButtons.failedToSavePhoto")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      if (!viewRef.current) {
        Alert.alert(
          t("common.error"),
          t("photoBooth.resultsButtons.nothingToShare")
        );
        return;
      }

      const capturedUri = await captureRef(
        viewRef.current,
        getCollageCaptureOptions(captureSizeRef.current)
      );

      await sharePhoto(capturedUri);
      trackPhotoBoothPhotoShared();
    } catch {
      Alert.alert(
        t("common.error"),
        t("photoBooth.resultsButtons.failedToSharePhoto")
      );
    }
  };

  useEffect(() => {
    if (autoSave) {
      setTimeout(() => {
        handleSave();
      }, 1000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSave]);

  return (
    <>
      <View style={styles.buttonRow}>
        <PhotoBoothResultsButton
          onPress={handleRetake}
          icon="arrow-left"
          title={t("photoBooth.resultsButtons.retake")}
          color={colors.primary}
          textColor={colors.white}
        />

        <PhotoBoothResultsButton
          onPress={handleSave}
          icon="save"
          title={t("common.save")}
          color={colors.primary}
          textColor={colors.white}
          loading={loading}
        />

        <PhotoBoothResultsButton
          onPress={handleShare}
          icon="share-alt"
          title={t("common.share")}
          color={colors.primary}
          textColor={colors.white}
        />

        <PhotoBoothResultsButton
          onPress={() => setFlipPhotosHorizontally(!flipPhotosHorizontally)}
          icon="retweet"
          title={t("photoBooth.resultsButtons.flip")}
          color={colors.primary}
          textColor={colors.white}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 12
  }
});
