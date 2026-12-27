import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { EventInviteStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

type Props = NativeStackScreenProps<
  EventInviteStackParamList,
  "EventInviteMusic"
>;

export function EventInviteMusicScreen({ route }: Props) {
  const { t } = useTranslation();
  const { event } = route.params;

  return (
    <Screen
      header={
        <StackHeader title={t("invite.music.title")} icon="play-circle" />
      }
    >
      <View style={styles.container}>
        {event.music?.trim() ? (
          <Text type="subHeader" color={colors.black}>
            {event.music}
          </Text>
        ) : (
          <EmptyStateContainer
            title={t("invite.music.empty")}
            description={t("invite.music.emptyDescription")}
            icon="play-circle"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16
  }
});
