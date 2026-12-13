import { useCallback, useState } from "react";

import { useFocusRefresh } from "@/app/hooks/useFocusRefresh";
import { getEvents } from "@/services/photo-booth/events";
import { GalleryPhoto } from "@/types/photoBoothGallery";
import { parseDatabaseDate } from "@/utils/date";
import { log } from "@/utils/logging";

const MAX_SHOTS = 8;

function getPhotoTime(photo: GalleryPhoto) {
  const photoDate = parseDatabaseDate(
    photo.createdAt ?? (photo as GalleryPhoto & { date?: string }).date
  );
  return photoDate ? photoDate.getTime() : 0;
}

export function useLatestPhotoBoothShots(userId: string) {
  const [shots, setShots] = useState<GalleryPhoto[]>([]);

  const loadShots = useCallback(async () => {
    if (!userId) return;

    try {
      const events = await getEvents(userId);
      const latest = events
        .flatMap((event) => event.photos)
        .filter((photo) => photo.url ?? photo.uri)
        .sort((a, b) => getPhotoTime(b) - getPhotoTime(a))
        .slice(0, MAX_SHOTS);
      setShots(latest);
    } catch (error) {
      log(`Error loading latest photo booth shots: ${error}`, "error");
      setShots([]);
    }
  }, [userId]);

  useFocusRefresh(loadShots);

  return shots;
}
