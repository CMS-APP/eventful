import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { Divider } from "@/design-system/components/layout/Divider";
import { colors } from "@/design-system/tokens/colors";
import { createPostInDatabase } from "@/services/firebase/inspiration";
import { UserState } from "@/store/UserSlice";
import { Photo } from "@/types/Photo";
import { showOptionsAlert } from "@/utils/alertModal";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { UploadPhoto } from "../components/UploadPhoto";

interface CreatePostScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

export function CreatePostScreen({ navigation }: CreatePostScreenProps) {
  const { t } = useTranslation();
  const [postTitle, setPostTitle] = useState("");
  const [postDescription, setPostDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const name = useSelector((state: UserState) => state.name);
  const userId = useSelector((state: UserState) => state.uid);

  const createPost = useCallback(async () => {
    try {
      setLoading(true);
      await createPostInDatabase(postTitle, postDescription, photos, {
        name: name,
        uid: userId
      });
      setLoading(false);
      navigation.goBack();
    } catch (error) {
      logError("Error Creating Post", error);
      showErrorToast(t("inspiration.createPost.error"));
    } finally {
      setLoading(false);
    }
  }, [postTitle, postDescription, photos, name, userId, navigation, t]);

  function createNewPostAlert() {
    if (!postTitle || !postDescription) {
      return;
    }

    showOptionsAlert(
      t("inspiration.createPost.confirmTitle"),
      t("inspiration.createPost.confirmMessage"),
      [
        {
          text: t("common.cancel"),
          style: "cancel"
        },
        {
          text: t("inspiration.createPost.title"),
          onPress: createPost
        }
      ]
    );
  }

  return (
    <Screen
      header={<StackHeader modal title={t("inspiration.createPost.title")} />}
    >
      <View style={styles.contentContainer}>
        <Input
          placeholder={t("inspiration.createPost.titlePlaceholder")}
          value={postTitle}
          onChangeText={setPostTitle}
          backgroundColor={colors.white}
          textColor={colors.black}
        />

        <Input
          placeholder={t("inspiration.createPost.descriptionPlaceholder")}
          value={postDescription}
          onChangeText={setPostDescription}
          backgroundColor={colors.white}
          textColor={colors.black}
          multilineProps={{
            numberOfLines: 10,
            height: 200
          }}
        />

        <UploadPhoto photos={photos} setPhotos={setPhotos} />

        <Divider style={styles.divider} />

        <Button
          text={t("inspiration.createPost.submitButton")}
          color={colors.primary}
          textColor={colors.white}
          onPress={createNewPostAlert}
          loading={loading}
          leadingIcon="plus"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    gap: 12,
    paddingHorizontal: 24
  },
  divider: {
    marginVertical: 12
  }
});
