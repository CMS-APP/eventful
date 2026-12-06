import AsyncStorage from "@react-native-async-storage/async-storage";

import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";

import { getData, saveData } from "@/services/local/async";
import { log } from "@/utils/logging";
import { generateUUID } from "@/utils/uuid";

export type PhotoBoothBackground = {
  id: string;
  fileName: string;
  width: number;
  height: number;
};

export type BackgroundMode = "plain" | "photo";

export const MAX_BACKGROUNDS = 20;

const MAX_DIMENSION = 3000;
const BACKGROUNDS_KEY = "photoBoothBackgrounds";
const SELECTED_BACKGROUND_KEY = "photoBoothSelectedBackground";
const BACKGROUND_MODE_KEY = "photoBoothBackgroundMode";
const BACKGROUNDS_DIRECTORY = `${FileSystem.documentDirectory}photo-booth-backgrounds/`;

export function getBackgroundUri(background: PhotoBoothBackground) {
  return `${BACKGROUNDS_DIRECTORY}${background.fileName}`;
}

export async function getBackgrounds(): Promise<PhotoBoothBackground[]> {
  return (await getData(BACKGROUNDS_KEY)) ?? [];
}

export async function addBackground(image: {
  uri: string;
  width: number;
  height: number;
}): Promise<PhotoBoothBackground> {
  const resize =
    Math.max(image.width, image.height) > MAX_DIMENSION
      ? [
          {
            resize:
              image.width >= image.height
                ? { width: MAX_DIMENSION }
                : { height: MAX_DIMENSION }
          }
        ]
      : [];
  const result = await ImageManipulator.manipulateAsync(image.uri, resize, {
    compress: 0.9,
    format: ImageManipulator.SaveFormat.JPEG
  });

  const id = generateUUID();
  const background = {
    id,
    fileName: `${id}.jpg`,
    width: result.width,
    height: result.height
  };

  await FileSystem.makeDirectoryAsync(BACKGROUNDS_DIRECTORY, {
    intermediates: true
  });
  await FileSystem.moveAsync({
    from: result.uri,
    to: getBackgroundUri(background)
  });

  try {
    await saveData(BACKGROUNDS_KEY, [background, ...(await getBackgrounds())]);
  } catch (error) {
    await FileSystem.deleteAsync(getBackgroundUri(background), {
      idempotent: true
    });
    throw error;
  }
  return background;
}

export async function deleteBackground(background: PhotoBoothBackground) {
  const backgrounds = await getBackgrounds();
  await Promise.all([
    FileSystem.deleteAsync(getBackgroundUri(background), { idempotent: true }),
    saveData(
      BACKGROUNDS_KEY,
      backgrounds.filter((item) => item.id !== background.id)
    )
  ]);
}

export async function getBackgroundMode(): Promise<BackgroundMode> {
  return (await AsyncStorage.getItem(BACKGROUND_MODE_KEY)) === "photo"
    ? "photo"
    : "plain";
}

export async function saveBackgroundSelection(
  mode: BackgroundMode,
  id?: string
) {
  try {
    await AsyncStorage.setItem(BACKGROUND_MODE_KEY, mode);
    if (id) await AsyncStorage.setItem(SELECTED_BACKGROUND_KEY, id);
  } catch (error) {
    log(`Error saving photo booth background: ${error}`, "error");
  }
}

export async function getSelectedBackground(): Promise<PhotoBoothBackground | null> {
  const id = await AsyncStorage.getItem(SELECTED_BACKGROUND_KEY);
  if (!id) return null;

  const background = (await getBackgrounds()).find((item) => item.id === id);
  if (!background) return null;

  const { exists } = await FileSystem.getInfoAsync(
    getBackgroundUri(background)
  );
  return exists ? background : null;
}
