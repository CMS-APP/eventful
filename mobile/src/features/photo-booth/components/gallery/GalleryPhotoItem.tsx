import { useMemo, useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { ImageBackground } from "expo-image";

import { useAppDimensions } from "@/app/hooks/useAppDimensions";
import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Skeleton } from "@/design-system/components/feedback/Skeleton";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { GalleryPhoto } from "@/types/photoBoothGallery";

const DEFAULT_ASPECT_RATIO = 3 / 4;

export function GalleryPhotoItem({
  photo,
  onPhotoPress,
  maxHeight: maxHeightOverride
}: {
  photo: GalleryPhoto;
  onPhotoPress?: (photo: GalleryPhoto) => void;
  maxHeight?: number;
}) {
  const maxWidth = useAppDimensions().screenWidth - 100;
  const defaultMaxHeight = useAppDimensions().screenHeight - 200;
  const maxHeight = maxHeightOverride ?? defaultMaxHeight;

  const imageUri =
    photo.type === "local"
      ? (photo.uri ?? photo.url)
      : (photo.url ?? photo.uri);
  const { photoId } = photo;

  const [loading, setLoading] = useState(true);

  const imageSize = useMemo(() => {
    const sourceWidth = photo.width ?? maxWidth;
    const sourceHeight = photo.height ?? sourceWidth / DEFAULT_ASPECT_RATIO;

    const widthScaleFactor = maxWidth / sourceWidth;
    const heightScaleFactor = maxHeight / sourceHeight;
    const scaleFactor = Math.min(widthScaleFactor, heightScaleFactor);

    return {
      width: sourceWidth * scaleFactor,
      height: sourceHeight * scaleFactor
    };
  }, [photo.width, photo.height, maxWidth, maxHeight]);

  return (
    <TouchableOpacity
      style={styles.touchable}
      disabled={loading || !onPhotoPress}
      onPress={() => onPhotoPress?.(photo)}
      hitSlop={getHitSlop("medium")}
    >
      <View style={styles.container}>
        <View style={[styles.imageWrapper, imageSize]}>
          {loading && (
            <Skeleton
              width={imageSize.width}
              height={imageSize.height}
              borderRadius={12}
              style={styles.skeleton}
            />
          )}
          <ImageBackground
            source={{
              uri: imageUri ?? "",
              cacheKey:
                photo.type === "local" ? photoId : (photo.storageId ?? photoId)
            }}
            transition={300}
            style={[styles.imageBackground, imageSize]}
            onLoadEnd={() => setLoading(false)}
          >
            <View style={styles.typeContainer}>
              {!loading && photo.type === "cloud" && (
                <IconTile icon="cloud" size={30} iconSize={16} shape="square" />
              )}
              {!loading && photo.type === "local" && (
                <IconTile
                  icon="folder"
                  size={30}
                  iconSize={16}
                  shape="square"
                />
              )}
              {!loading && photo.type === "both" && (
                <>
                  <IconTile
                    icon="cloud"
                    size={30}
                    iconSize={16}
                    shape="square"
                  />
                  <IconTile
                    icon="folder"
                    size={30}
                    iconSize={16}
                    shape="square"
                  />
                </>
              )}
            </View>
          </ImageBackground>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "100%"
  },
  imageBackground: {
    borderRadius: 12
  },
  imageWrapper: {
    justifyContent: "center"
  },
  skeleton: {
    position: "absolute"
  },
  touchable: {
    alignSelf: "stretch",
    width: "100%"
  },
  typeContainer: {
    alignItems: "flex-start",
    flexDirection: "row",
    flex: 1,
    gap: 4,
    justifyContent: "flex-end",
    right: -4,
    top: -4
  }
});
