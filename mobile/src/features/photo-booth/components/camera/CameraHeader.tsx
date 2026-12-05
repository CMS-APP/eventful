import { useTranslation } from "react-i18next";

import { CameraOverlayHeader } from "@/components/camera/CameraOverlayHeader";
import { usePhotoBoothSession } from "@/features/photo-booth/context/session/PhotoBoothSessionContext";

import { CameraSelectedCollage } from "./CameraSelectedCollage";

export function CameraHeader({
  show,
  setShow
}: {
  show: boolean;
  setShow: (show: boolean) => void;
}) {
  const { t } = useTranslation();
  const { isBoothRunning } = usePhotoBoothSession();

  return (
    <CameraOverlayHeader
      title={t("photoBooth.shared.photoBooth")}
      subtitle={t("photoBooth.cameraHeader.subtitle")}
      visible={!isBoothRunning}
    >
      <CameraSelectedCollage show={show} setShow={setShow} />
    </CameraOverlayHeader>
  );
}
