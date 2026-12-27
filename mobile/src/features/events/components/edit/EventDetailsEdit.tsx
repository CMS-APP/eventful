import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { StyleSheet, View } from "react-native";

import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import { EventDateTimeRangeEditor } from "@/features/events/components/edit/components/EventDateTimeRangeEditor";
import { Event } from "@/types/Event";

interface EventDetailsEditProps {
  event: Event;
  setEvent: (event: Event) => void;
}

export function EventDetailsEdit({ event, setEvent }: EventDetailsEditProps) {
  const { t } = useTranslation();
  const setEventName = useCallback(
    (text: string) => {
      setEvent({
        ...event,
        name: text
      });
    },
    [setEvent, event]
  );

  const setEventTheme = useCallback(
    (text: string) => {
      setEvent({
        ...event,
        theme: text
      });
    },
    [setEvent, event]
  );

  return (
    <View style={styles.container}>
      <Input
        placeholder={t("events.eventDetails.namePlaceholder")}
        value={event.name}
        onChangeText={(text) => setEventName(text)}
        backgroundColor={colors.white}
        textColor={colors.black}
      />

      <Input
        placeholder={t("events.eventDetails.themePlaceholder")}
        value={event.theme}
        onChangeText={(text) => setEventTheme(text)}
        backgroundColor={colors.white}
        textColor={colors.black}
      />

      <EventDateTimeRangeEditor
        event={event}
        setEvent={setEvent}
        handleSaveChanges={() => {}}
        showSaveChanges={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
    paddingHorizontal: 16
  }
});
