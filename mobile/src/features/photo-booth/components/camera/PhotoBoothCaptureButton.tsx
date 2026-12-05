import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { CameraActionButton } from "@/components/camera/CameraActionButton";
import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSession } from "@/features/photo-booth/context/session/PhotoBoothSessionContext";
import { trackPhotoBoothSessionStarted } from "@/services/analytics/events";

interface PhotoBoothCaptureButtonProps {
  disabled?: boolean;
  redo?: boolean;
}

export function PhotoBoothCaptureButton({
  disabled = false,
  redo = false
}: PhotoBoothCaptureButtonProps) {
  const { t } = useTranslation();
  const { isBoothRunning, setIsBoothRunning } = usePhotoBoothSession();
  const { isCameraReady, setPhotos } = usePhotoBoothCamera();

  const handlePress = useCallback(() => {
    if (!isBoothRunning) {
      trackPhotoBoothSessionStarted();
    }
    setIsBoothRunning(!isBoothRunning);
    if (!redo) {
      setPhotos([]);
    }
  }, [isBoothRunning, redo, setIsBoothRunning, setPhotos]);

  return (
    <CameraActionButton
      label={t(
        isBoothRunning
          ? "photoBooth.captureButton.stop"
          : "photoBooth.captureButton.capture"
      )}
      onPress={handlePress}
      disabled={disabled || !isCameraReady}
    />
  );
}
