import { createContext, useContext } from "react";

import type { CollageSize } from "@/features/photo-booth/components/result/collageScale";
import type {
  BackgroundMode,
  PhotoBoothBackground
} from "@/services/photo-booth/backgrounds";

export type PhotoBoothBackgroundContextValue = {
  backgroundMode: BackgroundMode;
  selectedBackground: PhotoBoothBackground | null;
  activeBackgroundUri: string | null;
  selectPlainBackground: () => void;
  selectPhotoBackground: (background?: PhotoBoothBackground) => void;
  deleteBackground: (background: PhotoBoothBackground) => Promise<void>;
  collageSize: CollageSize | null;
  setCollageSize: (size: CollageSize) => void;
};

export const PhotoBoothBackgroundContext =
  createContext<PhotoBoothBackgroundContextValue | null>(null);

export function usePhotoBoothBackground(): PhotoBoothBackgroundContextValue {
  const ctx = useContext(PhotoBoothBackgroundContext);
  if (ctx === null) {
    throw new Error(
      "usePhotoBoothBackground must be used within PhotoBoothBackgroundProvider"
    );
  }
  return ctx;
}
