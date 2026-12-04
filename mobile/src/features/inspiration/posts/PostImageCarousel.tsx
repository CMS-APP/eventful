import { useEffect, useState } from "react";

import { StyleSheet, View } from "react-native";

import i18n from "@/locale/i18n";
import { syncPostImage } from "@/services/local/cache";
import { Photo } from "@/types/Photo";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { ImageButtons } from "./images/ImageButtons";
import { ImageDots } from "./images/ImageDots";
import { PostImage } from "./images/PostImage";

interface PostImageCarouselProps {
  photos: Photo[];
  postId?: string;
}

export function PostImageCarousel({ photos, postId }: PostImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentImageUri, setCurrentImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadCachedImage() {
    if (photos.length === 0 || !postId) return;
    const currentPhoto = photos[currentIndex];
    try {
      const cachedImageUri = await syncPostImage(
        currentPhoto,
        postId,
        currentIndex
      );

      setCurrentImageUri(cachedImageUri);
    } catch (error) {
      log(`Error Loading Image: ${error}`, "error");
      showErrorToast(i18n.t("inspiration.posts.loadImageError"));
      setCurrentImageUri(currentPhoto.uri);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      await loadCachedImage();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, photos, postId]);

  return (
    <View style={styles.container}>
      {currentImageUri && (
        <PostImage currentImageUri={currentImageUri} loading={loading} />
      )}

      {photos.length > 1 && (
        <ImageButtons
          currentIndex={currentIndex}
          photos={photos}
          setCurrentIndex={setCurrentIndex}
        />
      )}

      {photos.length > 1 && (
        <ImageDots photos={photos} currentIndex={currentIndex} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingVertical: 12
  }
});
