import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { StyleSheet, View } from "react-native";

import { Input } from "@/design-system/components/inputs/Input";
import { Event } from "@/types/Event";

interface EventMusicEditProps {
  event: Event;
  setEvent: (event: Event) => void;
}

export function EventMusicEdit({ event, setEvent }: EventMusicEditProps) {
  const { t } = useTranslation();
  const setEventMusic = useCallback(
    (text: string) => {
      setEvent({
        ...event,
        music: text
      });
    },
    [event, setEvent]
  );

  return (
    <View style={styles.container}>
      <Input
        label={t("events.sections.music")}
        placeholder={t("events.musicEdit.placeholder")}
        value={event.music}
        onChangeText={setEventMusic}
        multilineProps={{ numberOfLines: 10, height: 100 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
    paddingHorizontal: 16
  }
});
