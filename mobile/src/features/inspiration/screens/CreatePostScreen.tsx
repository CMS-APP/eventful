import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList } from "@/app/navigation";
import { FlatHeader } from "@/components/screen/FlatHeader";
import { FlatHeaderProps } from "@/components/screen/props";
import { KeyboardScrollView } from "@/components/views/KeyboardScrollView";
import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import { createPostInDatabase } from "@/services/firebase/inspiration";
import { UserState } from "@/store/UserSlice";
import { Photo } from "@/types/Photo";
import { showOptionsAlert } from "@/utils/alertModal";
import { log } from "@/utils/logging";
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
      log(`Error Creating Post: ${error}`, "error");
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

  const headerConfig: FlatHeaderProps = {
    title: t("inspiration.createPost.title"),
    backgroundColor: colors.white,
    backAction: true
  };

  return (
    <View style={styles.container}>
      <KeyboardScrollView
        tabBarPresent={false}
        handleScroll={() => {}}
        _handleScroll={() => {}}
        backgroundColor={colors.white}
      >
        <View style={styles.headerContainer}>
          <FlatHeader {...headerConfig} />
          <View style={styles.contentContainer}>
            <Input
              placeholder={t("inspiration.createPost.titlePlaceholder")}
              value={postTitle}
              onChangeText={setPostTitle}
              backgroundColor={colors.lightGray}
              textColor={colors.black}
            />

            <Input
              placeholder={t("inspiration.createPost.descriptionPlaceholder")}
              value={postDescription}
              onChangeText={setPostDescription}
              backgroundColor={colors.lightGray}
              textColor={colors.black}
              multilineProps={{
                numberOfLines: 10,
                height: 200
              }}
            />

            <UploadPhoto photos={photos} setPhotos={setPhotos} />

            <View style={styles.divider} />

            <Button
              text={t("inspiration.createPost.submitButton")}
              color={colors.primary}
              textColor={colors.white}
              onPress={createNewPostAlert}
              loading={loading}
              leadingIcon="plus"
            />
          </View>
        </View>
      </KeyboardScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  contentContainer: {
    gap: 12,
    paddingHorizontal: 24
  },
  divider: {
    backgroundColor: colors.gray,
    height: 0.5,
    marginVertical: 12
  },
  headerContainer: {
    gap: 12,
    paddingTop: 24
  }
});
