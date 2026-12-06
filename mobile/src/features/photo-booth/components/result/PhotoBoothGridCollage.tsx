import { StyleSheet, View } from "react-native";

import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { CollageBackground } from "./CollageBackground";
import { PhotoBoothText } from "./PhotoBoothText";
import { ResultImage } from "./ResultImage";
import { COLLAGE_BASE_WIDTH } from "./collageScale";

type PhotoBoothGridCollageProps = {
  filter: string;
  onPhotoPress?: (index: number) => void;
};

export function PhotoBoothGridCollage({
  filter,
  onPhotoPress = () => {}
}: PhotoBoothGridCollageProps) {
  const width = COLLAGE_BASE_WIDTH;
  const gap = 12;

  const totalWidth = width / 1.5 - gap;
  const imageWidth = (totalWidth - gap) / 2 - gap;
  const imageHeight = imageWidth / (7 / 10);

  const { photos } = usePhotoBoothCamera();
  const { frameColor, flipPhotosHorizontally } = usePhotoBoothSettings();

  const topRow = photos.slice(0, 2);
  const bottomRow = photos.slice(2, 4);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.photoView,
          { backgroundColor: frameColor, width: totalWidth }
        ]}
      >
        <CollageBackground />
        <View style={[styles.photosGridRow, { gap, marginBottom: gap }]}>
          {topRow.map((photo, slot) => (
            <ResultImage
              filter={filter}
              key={`slot-${slot}-${photo.uri}`}
              photo={photo}
              flipped={flipPhotosHorizontally}
              width={imageWidth}
              height={imageHeight}
              onPhotoPress={onPhotoPress}
              index={slot}
            />
          ))}
        </View>

        <View style={[styles.photosGridRow, { gap }]}>
          {bottomRow.map((photo, slot) => (
            <ResultImage
              filter={filter}
              key={`slot-${slot + 2}-${photo.uri}`}
              photo={photo}
              flipped={flipPhotosHorizontally}
              width={imageWidth}
              height={imageHeight}
              onPhotoPress={onPhotoPress}
              index={slot + 2}
            />
          ))}
        </View>

        <PhotoBoothText collage={"grid"} />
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
  photosGridRow: {
    flexDirection: "row"
  }
});
