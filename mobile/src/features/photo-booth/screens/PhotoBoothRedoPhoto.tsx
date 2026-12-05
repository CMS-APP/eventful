import { useTranslation } from "react-i18next";

import { useCallback, useEffect, useRef, useState } from "react";

import { AppState, Platform } from "react-native";

import {
  type RouteProp,
  useFocusEffect,
  useIsFocused,
  useNavigation,
  useRoute
} from "@react-navigation/native";

import { CameraView, PhotoResult } from "expo-camera";

import {
  PhotoBoothStackNavigation,
  PhotoBoothStackParamList
} from "@/app/navigation";
import { CameraOverlayHeader } from "@/components/camera/CameraOverlayHeader";
import {
  CameraScreenLayout,
  cameraPreviewStyle
} from "@/components/camera/CameraScreenLayout";
import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSession } from "@/features/photo-booth/context/session/PhotoBoothSessionContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { PhotoBoothButtons } from "../components/camera/PhotoBoothButtons";
import {
  PhotoBoothTimer,
  PhotoBoothTimerHandle
} from "../components/camera/PhotoBoothTimer";

type RedoPhotoRoute = RouteProp<
  PhotoBoothStackParamList,
  "PhotoBoothRedoPhoto"
>;

export function PhotoBoothRedoPhoto() {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const isFocused = useIsFocused();

  const { params } = useRoute<RedoPhotoRoute>();
  const { index } = params;

  const {
    facing,
    flash,
    setIsCameraReady,
    setPhotos,
    selectedLens,
    onAvailableLensesChanged
  } = usePhotoBoothCamera();
  const { isBoothRunning, setIsBoothRunning } = usePhotoBoothSession();
  const { timerDuration } = usePhotoBoothSettings();

  const flashMode = flash ? "on" : "off";

  const cameraRef = useRef<CameraView>(null);
  const photoBoothTimerRef = useRef<PhotoBoothTimerHandle>(null);
  const [isLayoutReady, setIsLayoutReady] = useState(false);
  const [cameraSessionKey, setCameraSessionKey] = useState(0);
  const [canRenderCamera, setCanRenderCamera] = useState(true);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setIsBoothRunning(false);
      };
    }, [setIsBoothRunning])
  );

  useEffect(() => {
    if (!isBoothRunning) return;
    photoBoothTimerRef.current?.start();
  }, [isBoothRunning]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState !== "background" || !isBoothRunning) return;
      photoBoothTimerRef.current?.stop();
      setIsBoothRunning(false);
    });

    return () => subscription.remove();
  }, [isBoothRunning, setIsBoothRunning]);

  useEffect(() => {
    setIsCameraReady(false);
  }, [facing, isFocused, setIsCameraReady]);

  useEffect(() => {
    if (!isLayoutReady || !isFocused) return;
    if (Platform.OS !== "android") return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- must run synchronously before the setTimeout below to force the camera unmount that precedes the remount workaround
    setCanRenderCamera(false);
    const timer = setTimeout(() => {
      setCameraSessionKey((prev) => prev + 1);
      setCanRenderCamera(true);
    }, 80);

    return () => {
      clearTimeout(timer);
    };
  }, [facing, isFocused, isLayoutReady]);

  async function onTimerComplete() {
    setIsBoothRunning(false);

    const result = await cameraRef.current?.takePictureAsync();

    if (result) {
      setPhotos((prev: PhotoResult[]) => {
        const newPhotos = [...prev];
        newPhotos[index] = result;
        return newPhotos;
      });

      navigation.goBack();
    }
  }

  return (
    <CameraScreenLayout
      onLayout={() => {
        setIsLayoutReady(true);
      }}
      preview={
        isLayoutReady && isFocused && canRenderCamera ? (
          <CameraView
            key={`${facing}-${cameraSessionKey}`}
            ref={cameraRef}
            facing={facing}
            flash={flashMode}
            mirror={facing === "front"}
            selectedLens={selectedLens}
            onAvailableLensesChanged={onAvailableLensesChanged}
            onCameraReady={() => {
              setIsCameraReady(true);
            }}
            style={cameraPreviewStyle}
          />
        ) : null
      }
    >
      <CameraOverlayHeader
        title={t("photoBooth.shared.photoBooth")}
        subtitle={t("photoBooth.redoPhoto.subtitle", { number: index + 1 })}
        visible={!isBoothRunning}
      />

      {isBoothRunning ? (
        <PhotoBoothTimer
          ref={photoBoothTimerRef}
          durationMs={timerDuration * 1000}
          onComplete={onTimerComplete}
        />
      ) : null}

      <PhotoBoothButtons redo setShowCustomiseCollageModal={() => {}} />
    </CameraScreenLayout>
  );
}
