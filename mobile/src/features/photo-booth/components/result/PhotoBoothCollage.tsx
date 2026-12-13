import { useMemo } from "react";

import { StyleSheet, View } from "react-native";

import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothSettings } from "@/features/photo-booth/context/settings/PhotoBoothSettingsContext";

import { getCollageGeometry } from "../customise/collageGeometry";
import { CollageBackground } from "./CollageBackground";
import { PhotoBoothText } from "./PhotoBoothText";
import { ResultImage } from "./ResultImage";
import { useCollageUnit } from "./collageScale";

type PhotoBoothCollageProps = {
  filter: string;
  onPhotoPress?: (index: number) => void;
};

export function PhotoBoothCollage({
  filter,
  onPhotoPress = () => {}
}: PhotoBoothCollageProps) {
  const unit = useCollageUnit();
  const { photos, facing } = usePhotoBoothCamera();
  const { collageStyle, frameColor, flipPhotosHorizontally } =
    usePhotoBoothSettings();

  const { frameWidth, padding, slots, visibleSlots, textTop, textCollage } =
    useMemo(() => getCollageGeometry(collageStyle, unit), [collageStyle, unit]);

  return (
    <View
      style={{
        backgroundColor: frameColor,
        paddingBottom: padding,
        paddingHorizontal: padding,
        paddingTop: textTop,
        width: frameWidth
      }}
    >
      <CollageBackground />
      {slots.slice(0, visibleSlots).map((rect, slot) => {
        const photo = photos[slot];
        if (!photo) return null;
        return (
          <View
            key={`slot-${slot}-${photo.uri}`}
            style={[styles.slot, { left: rect.x, top: rect.y }]}
          >
            <ResultImage
              filter={filter}
              photo={photo}
              flipped={flipPhotosHorizontally && facing === "front"}
              width={rect.width}
              height={rect.height}
              onPhotoPress={onPhotoPress}
              index={slot}
            />
          </View>
        );
      })}
      <PhotoBoothText collage={textCollage} />
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: "absolute"
  }
});
