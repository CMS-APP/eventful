import { useTranslation } from "react-i18next";

import { useEffect, useState } from "react";

import { StyleSheet, View } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { EventInviteStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import i18n from "@/locale/i18n";
import { updateResponseInDatabase } from "@/services/firebase/invite";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

type Props = NativeStackScreenProps<
  EventInviteStackParamList,
  "EventInviteDietary"
>;

export function EventInviteFoodDrinkScreen({ route }: Props) {
  const { t } = useTranslation();
  const { event, invite } = route.params;
  const [dietary, setDietary] = useState(invite.dietary ?? "");

  useEffect(() => {
    if (invite.dietary !== dietary) {
      try {
        updateResponseInDatabase(invite, {
          response: invite.response,
          dietary
        });
      } catch (error) {
        log(`Error Updating Requirements: ${error}`, "error");
        showErrorToast(i18n.t("invite.foodDrink.updateError"));
      }
    }
  }, [dietary, invite]);

  if (!event || !invite) {
    return null;
  }

  return (
    <Screen
      headerConfig={{
        type: "flat",
        backgroundColor: colors.white,
        flatHeaderProps: {
          title: t("invite.shared.foodAndDrink"),
          backgroundColor: colors.white,
          backAction: true,
          icon: "utensils"
        }
      }}
      contentConfig={{
        backgroundColor: colors.white,
        tabBarPresent: false
      }}
    >
      <View style={styles.container}>
        <Input
          placeholder={t("invite.foodDrink.dietaryPlaceholder")}
          onChangeText={setDietary}
          value={dietary}
          backgroundColor={colors.white}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16
  }
});
