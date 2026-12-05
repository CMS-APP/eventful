import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { Linking, StyleSheet, View } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { EventInviteStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { SpotifyPlaylistItem } from "@/features/events/components/music/SpotifyPlaylistItem";
import { SpotifyPlaylist } from "@/types/SpotifyPlaylist";

type Props = NativeStackScreenProps<
  EventInviteStackParamList,
  "EventInviteMusic"
>;

export function EventInviteMusicScreen({ route }: Props) {
  const { t } = useTranslation();
  const { event } = route.params;

  const openPlaylist = useCallback((playlist: SpotifyPlaylist) => {
    Linking.openURL(`https://open.spotify.com/playlist/${playlist.id}`);
  }, []);

  return (
    <Screen
      headerConfig={{
        type: "flat",
        backgroundColor: colors.white,
        flatHeaderProps: {
          title: t("invite.music.title"),
          backgroundColor: colors.white,
          backAction: true,
          icon: "play-circle"
        }
      }}
      contentConfig={{
        backgroundColor: colors.white,
        tabBarPresent: false
      }}
    >
      <View style={styles.playlistsContainer}>
        {event.music && (
          <Text type="subHeader" color={colors.black}>
            {event.music}
          </Text>
        )}

        <Text type="subHeader" color={colors.black} center>
          {t("invite.music.playlists")}
        </Text>

        {event.playlists?.length > 0 ? (
          event.playlists.map((playlist) => (
            <SpotifyPlaylistItem
              key={playlist.id}
              onPress={() => openPlaylist(playlist)}
              added={false}
              playlist={playlist}
              backgroundColor={colors.lightGray}
            />
          ))
        ) : (
          <EmptyStateContainer
            title={t("invite.music.empty")}
            description={t("invite.music.empty")}
            icon="play-circle"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  playlistsContainer: {
    gap: 12,
    paddingHorizontal: 16
  }
});
