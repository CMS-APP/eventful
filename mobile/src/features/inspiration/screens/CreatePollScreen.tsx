import { useTranslation } from "react-i18next";

import { useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList } from "@/app/navigation";
import { FlatHeader } from "@/components/screen/FlatHeader";
import { FlatHeaderProps } from "@/components/screen/props";
import { KeyboardScrollView } from "@/components/views/KeyboardScrollView";
import { Button } from "@/design-system/components/buttons/Button";
import { Input } from "@/design-system/components/inputs/Input";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { padding } from "@/design-system/tokens/padding";
import { createPollInDatabase } from "@/services/firebase/inspiration";
import { showOptionsAlert } from "@/utils/alertModal";

interface CreatePollScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

export function CreatePollScreen({ navigation }: CreatePollScreenProps) {
  const { t } = useTranslation();
  const [pollTitle, setPollTitle] = useState("");
  const [pollSubtitle, setPollSubtitle] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>([]);
  const [pollOption, setPollOption] = useState("");

  function addPollOption() {
    if (!pollOption) return;
    setPollOptions((prev: string[]) => [...prev, pollOption]);
    setPollOption("");
  }

  function createNewPollAlert() {
    if (!pollTitle || !pollSubtitle || pollOptions.length < 2) {
      return;
    }

    showOptionsAlert(
      t("inspiration.createPoll.confirmTitle"),
      t("inspiration.createPoll.confirmMessage"),
      [
        {
          text: t("common.cancel"),
          style: "cancel"
        },
        {
          text: t("inspiration.createPoll.title"),
          onPress: () => {
            createPollInDatabase(pollTitle, pollSubtitle, pollOptions);
            navigation.goBack();
          }
        }
      ]
    );
  }

  const headerConfig: FlatHeaderProps = {
    title: t("inspiration.createPoll.title"),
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
              placeholder={t("inspiration.createPoll.titlePlaceholder")}
              value={pollTitle}
              onChangeText={setPollTitle}
              backgroundColor={colors.lightGray}
              textColor={colors.black}
            />

            <Input
              placeholder={t("inspiration.createPoll.subtitlePlaceholder")}
              value={pollSubtitle}
              onChangeText={setPollSubtitle}
              backgroundColor={colors.lightGray}
              textColor={colors.black}
            />

            <Text type="subHeader">
              {t("inspiration.createPoll.optionsHeader")}
            </Text>

            {pollOptions.map((option, index) => (
              <View
                key={`option-${index}-${option}`}
                style={[padding.smallWidget, styles.optionContainer]}
              >
                <View style={styles.optionContent}>
                  <Text type="body" style={styles.optionLabel}>
                    {t("inspiration.createPoll.optionLabel", {
                      number: index + 1
                    })}
                  </Text>
                  <Text type="body">{option}</Text>
                </View>

                <TouchableOpacity
                  onPress={() =>
                    setPollOptions((prev: string[]) =>
                      prev.filter((_, i) => i !== index)
                    )
                  }
                  hitSlop={getHitSlop("medium")}
                >
                  <View style={[padding.smallWidget, styles.removeButton]}>
                    <Text type="body" style={styles.removeButtonText}>
                      {t("common.remove")}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            ))}

            <Divider />

            <Input
              placeholder={t("inspiration.createPoll.newOptionPlaceholder")}
              value={pollOption}
              onChangeText={setPollOption}
              onSubmitEditing={addPollOption}
              backgroundColor={colors.lightGray}
              textColor={colors.black}
            />

            <Button
              text={t("inspiration.createPoll.addOption")}
              color={colors.primary}
              textColor={colors.white}
              onPress={addPollOption}
              leadingIcon="plus"
            />

            <Divider />

            <Button
              text={t("inspiration.createPoll.submitButton")}
              color={colors.primary}
              textColor={colors.white}
              onPress={createNewPollAlert}
              leadingIcon="poll"
            />
          </View>
        </View>
      </KeyboardScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12
  },
  contentContainer: {
    gap: 12,
    paddingHorizontal: 24
  },
  headerContainer: {
    gap: 12,
    paddingTop: 24
  },
  optionContainer: {
    ...card.small,
    flexDirection: "row"
  },
  optionContent: {
    flex: 1
  },
  optionLabel: {
    color: colors.gray
  },
  removeButton: {
    backgroundColor: colors.primary
  },
  removeButtonText: {
    color: colors.white
  }
});
