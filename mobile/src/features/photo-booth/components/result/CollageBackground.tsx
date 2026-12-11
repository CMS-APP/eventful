import { StyleSheet } from "react-native";

import { Image } from "expo-image";

import { usePhotoBoothBackground } from "@/features/photo-booth/context/background/PhotoBoothBackgroundContext";

export function CollageBackground() {
  const { activeBackgroundUri } = usePhotoBoothBackground();

  if (!activeBackgroundUri) return null;

  return (
    <Image
      source={{ uri: activeBackgroundUri }}
      contentFit="cover"
      style={StyleSheet.absoluteFill}
    />
  );
}
