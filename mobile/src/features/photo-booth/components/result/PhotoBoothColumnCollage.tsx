import { StyleSheet, View } from "react-native";

import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { CollageBackground } from "./CollageBackground";
import { PhotoBoothText } from "./PhotoBoothText";
import { ResultImage } from "./ResultImage";
import { COLLAGE_BASE_WIDTH } from "./collageScale";

type PhotoBoothColumnCollageProps = {
  filter: string;
  onPhotoPress?: (index: number) => void;
};

export function PhotoBoothColumnCollage({
  filter,
  onPhotoPress = () => {}
}: PhotoBoothColumnCollageProps) {
  const width = COLLAGE_BASE_WIDTH;

  const padding = 24;
  const imageWidth = width - padding;
  const imageHeight = imageWidth / (7 / 10);
  const totalWidth = imageWidth / 4 + padding / 2;

  const { photos } = usePhotoBoothCamera();
  const { frameColor, flipPhotosHorizontally } = usePhotoBoothSettings();

  const columnPhotos = photos.slice(0, 3);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.photoView,
          styles.photoViewColumn,
          { backgroundColor: frameColor, width: totalWidth }
        ]}
      >
        <CollageBackground />
        {columnPhotos.map((photo, slot) => (
          <ResultImage
            filter={filter}
            key={`slot-${slot}-${photo.uri}`}
            photo={photo}
            flipped={flipPhotosHorizontally}
            width={imageWidth / 4}
            height={imageHeight / 4}
            onPhotoPress={onPhotoPress}
            index={slot}
          />
        ))}

        <PhotoBoothText collage={"column"} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center"
  },
  photoView: {
    alignItems: "center",
    padding: 12
  },
  photoViewColumn: {
    alignItems: "center",
    gap: 6,
    padding: 6
  }
});
