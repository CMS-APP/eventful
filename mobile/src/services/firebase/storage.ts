import {
  FirebaseStorageTypes,
  deleteObject,
  getDownloadURL,
  listAll,
  putFile,
  ref
} from "@react-native-firebase/storage";

import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { SaveFormat } from "expo-image-manipulator";

import { FIREBASE_STORAGE } from "@/app/init/firebase";
import { log } from "@/utils/logging";

export async function downloadImageAsync(storageString: string) {
  const storageRef = ref(FIREBASE_STORAGE, storageString + ".jpg");
  return await getDownloadURL(storageRef);
}

export async function uploadImageAsync(
  uri: string,
  storageString: string,
  quality: number
) {
  const compressImage = async (uri: string) => {
    try {
      const manipResult = await ImageManipulator.manipulateAsync(uri, [], {
        compress: quality,
        format: SaveFormat.WEBP
      });
      return manipResult.uri;
    } catch (error) {
      log("Image compression warning: " + error, "warn");
      return uri;
    }
  };

  const info = await FileSystem.getInfoAsync(uri);
  const sizeInMB = info.exists ? info.size / (1024 * 1024) : 0;
  const uploadUri = sizeInMB > 1 ? await compressImage(uri) : uri;

  const storageRef = ref(FIREBASE_STORAGE, storageString + ".jpg");
  await putFile(storageRef, uploadUri);
}

export async function deleteImageAsync(storageString: string) {
  const storageRef = ref(FIREBASE_STORAGE, storageString + ".jpg");
  await deleteObject(storageRef);
}

async function deleteFolderRecursive(
  folderRef: FirebaseStorageTypes.Reference
): Promise<void> {
  const { items, prefixes } = await listAll(folderRef);
  await Promise.all([
    ...items.map((item) => deleteObject(item)),
    ...prefixes.map((prefix) => deleteFolderRecursive(prefix))
  ]);
}

export async function deleteUserGalleryAsync(userId: string) {
  await deleteFolderRecursive(ref(FIREBASE_STORAGE, `gallery/${userId}`));
}

export async function deleteUserImageAsnyc(userId: string) {
  try {
    await deleteImageAsync(`profilePhotos/${userId}/profilePicture`);
  } catch (error) {
    if ((error as any).code === "storage/object-not-found") {
      log(`User image "${userId}" does not exist`, "warn");
      return;
    }
    log(`Error deleting user image "${userId}": ${error}`, "error");
    throw error;
  }
}
