import { StyleSheet, View } from "react-native";

import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { CollageBackground } from "./CollageBackground";
import { PhotoBoothText } from "./PhotoBoothText";
import { ResultImage } from "./ResultImage";
import { COLLAGE_BASE_WIDTH } from "./collageScale";

type PhotoBoothRowCollageProps = {
  filter: string;
  onPhotoPress?: (index: number) => void;
};

export function PhotoBoothRowCollage({
  filter,
  onPhotoPress = () => {}
}: PhotoBoothRowCollageProps) {
  const width = COLLAGE_BASE_WIDTH;

  const { photos } = usePhotoBoothCamera();
  const { frameColor, flipPhotosHorizontally } = usePhotoBoothSettings();

  const rowPhotos = photos.slice(0, 3);

  const gap = 12;
  const marginHorizontal = 48;
  const totalWidth = width - marginHorizontal - gap * 2;
  const imageWidth = (totalWidth - gap) / 3 - gap;
  const imageHeight = imageWidth / (7 / 10);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.photoView,
          { backgroundColor: frameColor, width: totalWidth }
        ]}
      >
        <CollageBackground />
        <View style={[styles.photosGridRow, { gap }]}>
          {rowPhotos.map((photo, slot) => (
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
        <PhotoBoothText collage={"row"} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center"
  },
  photoView: {
    padding: 12
  },
  photosGridRow: {
    flexDirection: "row",
    justifyContent: "center"
  }
});
