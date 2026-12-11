import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import type { CollageSize } from "@/features/photo-booth/components/result/collageScale";
import {
  type BackgroundMode,
  type PhotoBoothBackground,
  deleteBackground as deleteStoredBackground,
  getBackgroundMode,
  getBackgroundUri,
  getSelectedBackground,
  saveBackgroundSelection
} from "@/services/photo-booth/backgrounds";
import { log } from "@/utils/logging";

import { PhotoBoothBackgroundContext } from "./PhotoBoothBackgroundContext";

export function PhotoBoothBackgroundProvider({
  children
}: {
  children: ReactNode;
}) {
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>("plain");
  const [selectedBackground, setSelectedBackground] =
    useState<PhotoBoothBackground | null>(null);
  const [collageSize, setCollageSize] = useState<CollageSize | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [mode, background] = await Promise.all([
          getBackgroundMode(),
          getSelectedBackground()
        ]);
        setSelectedBackground(background);
        setBackgroundMode(background ? mode : "plain");
      } catch (error) {
        log(`Error loading photo booth background: ${error}`, "error");
      }
    }
    load();
  }, []);

  const selectPlainBackground = useCallback(() => {
    setBackgroundMode("plain");
    saveBackgroundSelection("plain");
  }, []);

  const selectPhotoBackground = useCallback(
    (background?: PhotoBoothBackground) => {
      const next = background ?? selectedBackground;
      if (!next) return;

      setSelectedBackground(next);
      setBackgroundMode("photo");
      saveBackgroundSelection("photo", next.id);
    },
    [selectedBackground]
  );

  const deleteBackground = useCallback(
    async (background: PhotoBoothBackground) => {
      await deleteStoredBackground(background);
      if (selectedBackground?.id !== background.id) return;
      setSelectedBackground(null);
      setBackgroundMode("plain");
      saveBackgroundSelection("plain");
    },
    [selectedBackground]
  );

  const value = useMemo(
    () => ({
      backgroundMode,
      selectedBackground,
      activeBackgroundUri:
        backgroundMode === "photo" && selectedBackground
          ? getBackgroundUri(selectedBackground)
          : null,
      selectPlainBackground,
      selectPhotoBackground,
      deleteBackground,
      collageSize,
      setCollageSize
    }),
    [
      backgroundMode,
      selectedBackground,
      selectPlainBackground,
      selectPhotoBackground,
      deleteBackground,
      collageSize
    ]
  );

  return (
    <PhotoBoothBackgroundContext.Provider value={value}>
      {children}
    </PhotoBoothBackgroundContext.Provider>
  );
}
