import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { PhotoBoothStackNavigation } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { IconButton } from "@/design-system/components/buttons/IconButton";
import { colors } from "@/design-system/tokens/colors";
import {
  PhotoBoothHomeBlur,
  PhotoBoothHomePaywall
} from "@/features/photo-booth/components/home/PhotoBoothHomePaywall";
import { PhotoBoothLatestShots } from "@/features/photo-booth/components/home/PhotoBoothLatestShots";
import { PhotoBoothLivePreview } from "@/features/photo-booth/components/home/PhotoBoothLivePreview";
import { PhotoBoothManageTiles } from "@/features/photo-booth/components/home/PhotoBoothManageTiles";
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

  function handleLockPress() {
    if (locked) {
      setPresentUnlockModal(true);
    } else {
      setPresentLockModal(true);
    }
  }

  useFocusEffect(
    useCallback(() => {
      return () => {
        setPhotos([]);
      };
    }, [setPhotos])
  );

  return (
    <View style={styles.root}>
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
        header={
          <RootHeader
            title={t("photoBooth.shared.photoBooth")}
            subTitle={t("photoBooth.home.subtitle")}
            icon="camera"
            rightButton={
              <IconButton
                icon={locked ? "lock" : "unlock"}
                color={colors.white}
                size="large"
                onPress={handleLockPress}
              />
            }
          />
        }
        fixed={
          !hasAccess && (
            <View pointerEvents="none">
              <PhotoBoothHomeBlur>
                <PhotoBoothLivePreview enabled={false} onOpen={handleOpen} />

                <PhotoBoothLatestShots
                  shots={[]}
                  locked={false}
                  onGalleryPress={handleGalleryPress}
                  onShotPress={() => {}}
                />

                <PhotoBoothManageTiles disabled={false} />
              </PhotoBoothHomeBlur>
            </View>
          )
        }
      >
        {hasAccess && (
          <View style={styles.container}>
            <PhotoBoothLivePreview enabled={hasAccess} onOpen={handleOpen} />

            <PhotoBoothLatestShots
              shots={shots}
              locked={locked}
              onGalleryPress={handleGalleryPress}
              onShotPress={(photo) =>
                navigation.navigate("PhotoBoothPhoto", {
                  photo,
                  shareOnly: true
                })
              }
            />

            <PhotoBoothManageTiles disabled={locked} />
          </View>
        )}
      </Screen>

      {!hasAccess && <PhotoBoothHomePaywall />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 22,
    paddingHorizontal: 24
  },
  root: {
    flex: 1
  }
});
