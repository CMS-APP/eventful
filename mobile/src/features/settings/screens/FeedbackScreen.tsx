import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { Alert, StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { Button } from "@/design-system/components/buttons/Button";
import { SegmentedControl } from "@/design-system/components/buttons/SegmentedControl";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import { sendFeedbackToDatabase } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { User } from "@/types/User";

const FEEDBACK_TYPES = ["New Feature", "Bug Report"];
const FEEDBACK_TYPE_LABEL_KEYS = [
  "settings.feedback.typeNewFeature",
  "settings.feedback.typeBugReport"
];

export function FeedbackScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const email = useSelector((state: UserState) => state.email);
  const userId = useSelector((state: UserState) => state.uid);
  const name = useSelector((state: UserState) => state.name);
  const username = useSelector((state: UserState) => state.username);

  const [type, setType] = useState(FEEDBACK_TYPES[0]);
  const [description, setDescription] = useState("");

  const handleSubmit = useCallback(() => {
    if (description.trim() === "") {
      Alert.alert(
        t("settings.feedback.noInputTitle"),
        t("settings.feedback.noInputMessage")
      );
      return;
    }

    sendFeedbackToDatabase(
      { uid: userId, email, name, username } as User,
      type,
      description
    );
    Alert.alert(
      t("settings.feedback.sentTitle"),
      t("settings.feedback.sentMessage")
    );
    navigation.goBack();
  }, [description, userId, email, name, username, type, navigation, t]);

  return (
    <Screen header={<StackHeader modal title={t("settings.feedback.title")} />}>
      <View style={styles.content}>
        <SegmentedControl
          selections={FEEDBACK_TYPES}
          labels={FEEDBACK_TYPE_LABEL_KEYS.map((key) => t(key))}
          selectedButton={type}
          setSelectedButton={setType}
          pressColor={colors.primary}
          nonPressColor={colors.gray}
        />

        <View style={styles.field}>
          <Input
            placeholder={
              type === "Bug Report"
                ? t("settings.feedback.bugPlaceholder")
                : t("settings.feedback.featurePlaceholder")
            }
            value={description}
            onChangeText={setDescription}
            multilineProps={{ numberOfLines: 10, height: 200 }}
            backgroundColor={colors.white}
            textColor={colors.black}
          />

          <Button
            text={t("settings.feedback.sendFeedback")}
            color={colors.primary}
            textColor={colors.white}
            onPress={handleSubmit}
            leadingIcon="paper-plane"
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 20
  },
  field: {
    gap: 8,
    paddingHorizontal: 24
  }
});
