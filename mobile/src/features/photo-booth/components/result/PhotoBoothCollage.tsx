import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { PhotoBoothColumnCollage } from "./PhotoBoothColumnCollage";
import { PhotoBoothGridCollage } from "./PhotoBoothGridCollage";
import { PhotoBoothRowCollage } from "./PhotoBoothRowCollage";
import { PhotoBoothSingleCollage } from "./PhotoBoothSingleCollage";

type PhotoBoothCollageProps = {
  filter: string;
  onPhotoPress?: (index: number) => void;
};

export function PhotoBoothCollage({
  filter,
  onPhotoPress
}: PhotoBoothCollageProps) {
  const { collageStyle } = usePhotoBoothSettings();

  if (collageStyle === "single") {
    return (
      <PhotoBoothSingleCollage filter={filter} onPhotoPress={onPhotoPress} />
    );
  }

  if (collageStyle === "row") {
    return <PhotoBoothRowCollage filter={filter} onPhotoPress={onPhotoPress} />;
  }

  if (collageStyle === "column") {
    return (
      <PhotoBoothColumnCollage filter={filter} onPhotoPress={onPhotoPress} />
    );
  }

  if (collageStyle === "square") {
    return (
      <PhotoBoothGridCollage filter={filter} onPhotoPress={onPhotoPress} />
    );
  }

  return null;
}
