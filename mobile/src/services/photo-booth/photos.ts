import { PhotoResult } from "expo-camera";
import * as MediaLibrary from "expo-media-library/legacy";

import { logError } from "@/utils/logging";

export function isOutOfStorageError(error: unknown): boolean {
  return String(error).includes("PHPhotosErrorDomain error 3305");
}

export async function saveIndividualPhoto(photo: PhotoResult): Promise<void> {
  if (!photo.uri) {
    return;
  }

  try {
    await MediaLibrary.createAssetAsync(photo.uri);
  } catch (error) {
    if (isOutOfStorageError(error)) {
      logError("Error saving photo: device is out of storage");
    } else {
      logError("Error saving photo", error);
    }
    throw error;
  }
}
