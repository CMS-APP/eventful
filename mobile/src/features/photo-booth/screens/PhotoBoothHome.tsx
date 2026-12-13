import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { AppStackParamList, PhotoBoothStackNavigation } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { PhotoBoothLatestShots } from "@/features/photo-booth/components/home/PhotoBoothLatestShots";
import { PhotoBoothLivePreview } from "@/features/photo-booth/components/home/PhotoBoothLivePreview";
import { PhotoBoothManageTiles } from "@/features/photo-booth/components/home/PhotoBoothManageTiles";
import { PhotoBoothPaywallFeatures } from "@/features/photo-booth/components/home/PhotoBoothPaywallFeatures";
import { usePhotoBoothCamera } from "@/features/photo-booth/context/camera/PhotoBoothCameraContext";
import { usePhotoBoothPermissions } from "@/features/photo-booth/context/permissions/PhotoBoothPermissionsContext";
import { usePhotoBoothSession } from "@/features/photo-booth/context/session/PhotoBoothSessionContext";
import { useLatestPhotoBoothShots } from "@/features/photo-booth/hooks/useLatestPhotoBoothShots";
import { PhotoBoothLockModal } from "@/features/photo-booth/modals/PhotoBoothLockModal";
import { PhotoBoothUnlockModal } from "@/features/photo-booth/modals/PhotoBoothUnlockModal";
import { UserState } from "@/store/UserSlice";

export function PhotoBoothHome() {
  const { t } = useTranslation();
  const navigation = useNavigation<PhotoBoothStackNavigation>();
  const paywallNavigation =
    useNavigation<StackNavigationProp<AppStackParamList>>();
  const { setPhotos } = usePhotoBoothCamera();
  const { locked, setLocked, lockPin, setLockPin } = usePhotoBoothSession();
  const { ensurePermissions } = usePhotoBoothPermissions();

  const userId = useSelector((state: UserState) => state.uid);
  const premium = useSelector((state: UserState) => state.premium);
  const photoBooth = useSelector((state: UserState) => state.photoBooth);
  const hasAccess = premium || photoBooth;
  const shots = useLatestPhotoBoothShots(userId);

  const [presentLockModal, setPresentLockModal] = useState(false);
  const [presentUnlockModal, setPresentUnlockModal] = useState(false);

  async function handleOpen() {
    if (!(await ensurePermissions())) return;
    navigation.navigate("PhotoBoothCamera");
  }

  async function handleGalleryPress() {
    if (!(await ensurePermissions())) return;
    navigation.navigate("PhotoBoothGallery");
  }

  useFocusEffect(
    useCallback(() => {
      return () => {
        setPhotos([]);
      };
    }, [setPhotos])
  );

  return (
    <>
      <PhotoBoothLockModal
        setLocked={setLocked}
        presentModal={presentLockModal}
        setPresentModal={setPresentLockModal}
        setLockPin={setLockPin}
      />

      <PhotoBoothUnlockModal
        setLocked={setLocked}
        presentModal={presentUnlockModal}
        setPresentModal={setPresentUnlockModal}
        lockPin={lockPin}
        setLockPin={setLockPin}
      />

      <Screen
        headerConfig={{
          type: "curvy",
          curvyHeaderProps: {
            title: t("photoBooth.shared.photoBooth"),
            subTitle: t("photoBooth.home.subtitle"),
            icon: "camera",
            color: colors.white,
            accountButton: false,
            backgroundColor: colors.primary,
            iconRight: locked ? "lock" : "unlock",
            iconRightAction: () => {
              if (locked) {
                setPresentUnlockModal(true);
              } else {
                setPresentLockModal(true);
              }
            }
          }
        }}
        contentConfig={{
          tabBarPresent: !locked
        }}
        blurOverlay={{
          visible: !hasAccess,
          children: (
            <>
              <View style={styles.lockedIconCircle}>
                <FontAwesome5 name="crown" size={26} color={colors.white} />
              </View>

              <Text type="subHeader" color={colors.black} center>
                {t("photoBooth.home.subscriptionRequired")}
              </Text>

              <PhotoBoothPaywallFeatures />

              <Button
                fullWidth
                text={t("photoBooth.home.subscribe")}
                leadingIcon="credit-card"
                onPress={() => {
                  paywallNavigation.navigate("Paywall", {
                    type: "photoBooth"
                  });
                }}
                color={colors.secondary}
                textColor={colors.white}
              />
            </>
          )
        }}
      >
        <View
          style={styles.container}
          pointerEvents={hasAccess ? "auto" : "none"}
        >
          <PhotoBoothLivePreview enabled={hasAccess} onOpen={handleOpen} />

          <PhotoBoothLatestShots
            shots={shots}
            locked={locked}
            onGalleryPress={handleGalleryPress}
            onShotPress={(photo) =>
              navigation.navigate("PhotoBoothPhoto", { photo, shareOnly: true })
            }
          />

          <PhotoBoothManageTiles disabled={locked} />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 22,
    marginTop: 52,
    paddingHorizontal: 24
  },
  lockedIconCircle: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 32,
    height: 64,
    justifyContent: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    width: 64
  }
});
