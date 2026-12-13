import { useTranslation } from "react-i18next";

import { useCallback, useState } from "react";

import { Linking, StyleSheet, TouchableOpacity, View } from "react-native";

import { useFocusEffect, useIsFocused } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { CameraView, PermissionStatus } from "expo-camera";
import { Image } from "expo-image";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { usePhotoBoothPermissions } from "@/features/photo-booth/context/permissions/PhotoBoothPermissionsContext";
import { usePhotoBoothSession } from "@/features/photo-booth/context/session/PhotoBoothSessionContext";

const CARD_HEIGHT = 388;

interface PhotoBoothLivePreviewProps {
  enabled: boolean;
  onOpen: () => void;
}

export function PhotoBoothLivePreview({
  enabled,
  onOpen
}: PhotoBoothLivePreviewProps) {
  const { t } = useTranslation();
  const isFocused = useIsFocused();
  const { locked } = usePhotoBoothSession();
  const { cameraPermission, requestCameraPermission } =
    usePhotoBoothPermissions();
  const [cameraReady, setCameraReady] = useState(false);

  useFocusEffect(
    useCallback(() => {
      return () => setCameraReady(false);
    }, [])
  );

  const granted = cameraPermission.status === PermissionStatus.GRANTED;
  const showCamera = enabled && isFocused && granted;
  const live = showCamera && cameraReady;

  async function handleEnableCamera() {
    if (cameraPermission.canAskAgain) {
      await requestCameraPermission();
    } else {
      Linking.openSettings();
    }
  }

  function getStatusLabel() {
    if (locked) return t("photoBooth.livePreview.locked");
    if (live) return t("photoBooth.livePreview.live");
    return t("photoBooth.livePreview.ready");
  }

  return (
    <View style={styles.card}>
      <Image
        source={require("@/assets/backgrounds/home-background.png")}
        contentFit="cover"
        style={[StyleSheet.absoluteFill, styles.placeholder]}
      />

      {showCamera && (
        <CameraView
          facing="front"
          onCameraReady={() => setCameraReady(true)}
          style={[StyleSheet.absoluteFill, !live && styles.hidden]}
        />
      )}

      <Image
        source={require("@/assets/textures/grain.png")}
        contentFit="cover"
        style={[StyleSheet.absoluteFill, styles.grain]}
      />
      <View style={[StyleSheet.absoluteFill, styles.gradient]} />
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />

      <View style={styles.statusRow}>
        <View style={styles.statusPill}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: locked ? colors.secondary : colors.primaryTint
              }
            ]}
          />
          <Text type="caption" color={colors.white} style={styles.statusText}>
            {getStatusLabel()}
          </Text>
        </View>
      </View>

      {enabled && !granted && (
        <View style={styles.permissionContainer}>
          <TouchableOpacity
            onPress={handleEnableCamera}
            hitSlop={getHitSlop("small")}
            style={styles.permissionButton}
          >
            <FontAwesome5 name="video" size={12} color={colors.black} />
            <Text type="caption" color={colors.black} style={styles.statusText}>
              {t("photoBooth.livePreview.enableCamera")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.openContainer}>
        <TouchableOpacity
          onPress={onOpen}
          disabled={!enabled}
          hitSlop={getHitSlop("small")}
          style={styles.shutterRing}
        >
          <View style={styles.shutter}>
            <FontAwesome5 name="camera" size={22} color={colors.black} />
          </View>
        </TouchableOpacity>
        <Text type="body" color={colors.white} style={styles.openLabel}>
          {t("photoBooth.home.openPhotoBooth")}
        </Text>
      </View>
    </View>
  );
}

const CORNER_SIZE = 22;
const CORNER_INSET = 18;
const CORNER_BORDER = 2;

const styles = StyleSheet.create({
  bottomLeft: {
    borderBottomWidth: CORNER_BORDER,
    borderLeftWidth: CORNER_BORDER,
    bottom: CORNER_INSET,
    left: CORNER_INSET
  },
  bottomRight: {
    borderBottomWidth: CORNER_BORDER,
    borderRightWidth: CORNER_BORDER,
    bottom: CORNER_INSET,
    right: CORNER_INSET
  },
  card: {
    backgroundColor: colors.black,
    borderRadius: 24,
    height: CARD_HEIGHT,
    overflow: "hidden"
  },
  corner: {
    borderColor: colors.white,
    height: CORNER_SIZE,
    position: "absolute",
    width: CORNER_SIZE
  },
  gradient: {
    experimental_backgroundImage:
      "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)"
  },
  grain: {
    mixBlendMode: "overlay",
    opacity: 0.5
  },
  hidden: {
    opacity: 0
  },
  openContainer: {
    alignItems: "center",
    bottom: 24,
    gap: 14,
    left: 0,
    position: "absolute",
    right: 0
  },
  openLabel: {
    fontFamily: "poppinsMedium",
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  permissionButton: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 999,
    flexDirection: "row",
    gap: 8,
    height: 32,
    paddingHorizontal: 14
  },
  permissionContainer: {
    alignItems: "center",
    left: 0,
    position: "absolute",
    right: 0,
    top: 120
  },
  placeholder: {
    opacity: 0.85
  },
  shutter: {
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: 33,
    height: 66,
    justifyContent: "center",
    width: 66
  },
  shutterRing: {
    alignItems: "center",
    borderColor: colors.white,
    borderRadius: 42,
    borderWidth: 4,
    height: 84,
    justifyContent: "center",
    width: 84
  },
  statusDot: {
    borderRadius: 3,
    height: 6,
    width: 6
  },
  statusPill: {
    alignItems: "center",
    backgroundColor: colors.blackTransparent,
    borderRadius: 999,
    flexDirection: "row",
    gap: 8,
    height: 26,
    paddingHorizontal: 12
  },
  statusRow: {
    alignItems: "center",
    left: 0,
    position: "absolute",
    right: 0,
    top: 22
  },
  statusText: {
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  topLeft: {
    borderLeftWidth: CORNER_BORDER,
    borderTopWidth: CORNER_BORDER,
    left: CORNER_INSET,
    top: CORNER_INSET
  },
  topRight: {
    borderRightWidth: CORNER_BORDER,
    borderTopWidth: CORNER_BORDER,
    right: CORNER_INSET,
    top: CORNER_INSET
  }
});
