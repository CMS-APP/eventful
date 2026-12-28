import { convertLocalEventsToDatabase } from "./migrations/1.0.0";
import { convertPhotoDataToGalleryPhotoData } from "./migrations/1.7.0";

export async function runLocalMigrations(userId: string) {
  await convertLocalEventsToDatabase(userId);
  await convertPhotoDataToGalleryPhotoData(userId);
}
