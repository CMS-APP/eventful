import { deleteField } from "@react-native-firebase/firestore";
import { useTranslation } from "react-i18next";
import { ActivityIndicator } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { Alert, Image, StyleSheet, TouchableOpacity, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";

import { AllStackParamList } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import {
  deleteImageAsync,
  uploadImageAsync
} from "@/services/firebase/storage";
import { getUserInfo, savePublicUserData } from "@/services/firebase/user";
import {
  computeImageHash,
  deleteCachedImage,
  saveLocalImageToCache,
  syncUserPicture
} from "@/services/local/cache";
import { UserState, setProfilePictureHash } from "@/store/UserSlice";
import { User } from "@/types/User";
import { showOptionsAlert } from "@/utils/alertModal";
import { haptics } from "@/utils/haptics";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

export function AccountPicture() {
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const [image, setImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);

  const userId = useSelector((state: UserState) => state.uid);
  const name = useSelector((state: UserState) => state.name);
  const dispatch = useDispatch();

  const navigation = useNavigation<StackNavigationProp<AllStackParamList>>();

  const syncPicture = useCallback(async () => {
    setImage(null);

    if (!userId) {
      setImageLoading(false);
      return;
    }

    const user = (await getUserInfo(userId)) as User;
    const imageUri = await syncUserPicture(user, true);
    setImage(imageUri as string);
    setImageLoading(false);
  }, [userId, setImageLoading]);

  useFocusEffect(
    useCallback(() => {
      syncPicture();
    }, [syncPicture])
  );

  const openImagePicker = useCallback(async () => {
    try {
      setImageLoading(true);

      setTimeout(async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0
        });

        if (!result.canceled) {
          const uri = result.assets[0].uri;

          await saveLocalImageToCache(uri, "profilePicture", true);
          setImage(uri);
          await uploadImageAsync(
            uri,
            `profilePhotos/${userId}/profilePicture`,
            0
          );

          const imageHash = await computeImageHash(uri);
          await savePublicUserData(userId, {
            profilePictureHash: imageHash
          } as User);
          dispatch(setProfilePictureHash(imageHash));
        }
      }, 10);
    } catch (error) {
      log(`Error Opening Photos: ${error}`, "error");
      showErrorToast(t("account.accountPicture.errorOpeningPhotos"));
    } finally {
      setImageLoading(false);
    }
  }, [userId, dispatch, t]);

  const requestPermissions = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status === "granted") {
      openImagePicker();
    } else {
      Alert.alert(
        t("account.accountPicture.permissionDenied"),
        t("account.accountPicture.photosPermissionMessage")
      );
    }
  }, [openImagePicker, t]);

  const deleteImage = useCallback(async () => {
    try {
      setImageLoading(true);
      setImage(null);
      await deleteCachedImage("profilePicture");
      await savePublicUserData(userId, {
        profilePictureHash: deleteField() as any
      });
      await deleteImageAsync(`profilePhotos/${userId}/profilePicture`);
      dispatch(setProfilePictureHash(undefined));
    } catch (error) {
      log(`Error Deleting Photo: ${error}`, "error");
      showErrorToast(t("account.accountPicture.errorDeletingPhoto"));
    } finally {
      setImageLoading(false);
    }
  }, [userId, dispatch, t]);

  const cameraAlertButton = useCallback(async () => {
    if (permission?.granted) {
      navigation.navigate("AccountPictureCamera" as never);
      return;
    }

    const result = await requestPermission();
    if (!result?.granted && permission) {
      Alert.alert(
        t("account.accountPicture.permissionDenied"),
        t("account.accountPicture.cameraPermissionMessage")
      );
      return;
    }
    navigation.navigate("AccountPictureCamera" as never);
  }, [permission, navigation, requestPermission, t]);

  const buttonPress = useCallback(() => {
    showOptionsAlert(
      t("account.accountPicture.profilePicture"),
      t("account.accountPicture.cameraOrLibrary"),
      [
        {
          text: t("account.accountPicture.camera"),
          onPress: cameraAlertButton
        },
        {
          text: t("account.accountPicture.photoLibrary"),
          onPress: requestPermissions
        },
        { text: t("common.cancel"), style: "cancel" }
      ]
    );
  }, [cameraAlertButton, requestPermissions, t]);

  const photoAlert = useCallback(() => {
    showOptionsAlert(
      t("account.accountPicture.profilePicture"),
      t("account.accountPicture.editOrRemove"),
      [
        { text: t("common.cancel"), style: "cancel" },
        { text: t("common.edit"), onPress: buttonPress },
        {
          text: t("common.remove"),
          style: "destructive",
          onPress: deleteImage
        }
      ]
    );
  }, [buttonPress, deleteImage, t]);

  const addPhoto = useCallback(() => {
    haptics.soft();
    if (image) {
      photoAlert();
    } else {
      buttonPress();
    }
  }, [image, photoAlert, buttonPress]);

  const initials = (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const renderImage = useCallback(() => {
    if (imageLoading) {
      return <ActivityIndicator color={colors.white} />;
    }
    if (image) {
      return (
        <Image
          source={{ uri: image }}
          style={styles.image}
          onError={() => {
            log("Error Loading Photo", "error");
            showErrorToast(t("account.accountPicture.errorLoadingPhoto"));
          }}
        />
      );
    }
    return (
      <Text type="title" color={colors.white} style={styles.initials}>
        {initials}
      </Text>
    );
  }, [imageLoading, image, initials, t]);

  return (
    <TouchableOpacity onPress={addPhoto} hitSlop={getHitSlop("medium")}>
      <View style={styles.avatar}>{renderImage()}</View>
      <View style={styles.badge}>
        <FontAwesome5 name="camera" size={12} color={colors.white} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    backgroundColor: colors.primaryTint,
    borderColor: colors.white,
    borderRadius: 48,
    borderWidth: 4,
    height: 96,
    justifyContent: "center",
    overflow: "hidden",
    width: 96
  },
  badge: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderColor: colors.white,
    borderRadius: 16,
    borderWidth: 3,
    bottom: 2,
    height: 32,
    justifyContent: "center",
    position: "absolute",
    right: -2,
    width: 32
  },
  image: {
    height: "100%",
    width: "100%"
  },
  initials: {
    lineHeight: 40
  }
});
