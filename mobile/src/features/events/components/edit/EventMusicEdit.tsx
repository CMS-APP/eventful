import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { StyleSheet, View } from "react-native";

import { Input } from "@/design-system/components/inputs/Input";
import { colors } from "@/design-system/tokens/colors";
import { SpotifyPlaylists } from "@/features/events/components/music/SpotifyPlaylists";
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
        placeholder={t("events.musicEdit.placeholder")}
        value={event.music}
        onChangeText={setEventMusic}
        backgroundColor={colors.white}
        textColor={colors.black}
        titleColor={colors.white}
        multilineProps={{ numberOfLines: 10, height: 100 }}
      />

      <SpotifyPlaylists event={event} setEvent={setEvent} />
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
