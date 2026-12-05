import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { EventsStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";

import { useEventEditor } from "../hooks/useEventEditor";

interface EventNotesScreenEditProps {
  route: RouteProp<EventsStackParamList, "EventEditNotes">;
}

export function EventNotesScreenEdit({ route }: EventNotesScreenEditProps) {
  const { t } = useTranslation();
  const { event, setEvent } = useEventEditor(route.params.event);

  return (
    <Screen
      headerConfig={{
        type: "flat",
        flatHeaderProps: {
          title: t("events.notesScreen.title"),
          backgroundColor: colors.primaryTint,
          dark: true,
          backAction: true,
          icon: "sticky-note"
        },
        backgroundColor: colors.primaryTint
      }}
      contentConfig={{
        tabBarPresent: true,
        backgroundColor: colors.primaryTint
      }}
    >
      <View style={styles.container}>
        <Input
          placeholder={t("events.notesScreen.title")}
          value={event.notes ?? ""}
          onChangeText={(text) =>
            setEvent((prev) => ({ ...prev, notes: text ?? "" }))
          }
          dark
          backgroundColor={colors.lightGray}
          textColor={colors.black}
          multilineProps={{ numberOfLines: 10, height: 300 }}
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
