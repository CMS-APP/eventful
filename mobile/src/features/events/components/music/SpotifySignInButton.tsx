import { deleteField } from "@react-native-firebase/firestore";
import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { padding } from "@/design-system/tokens/padding";
import { savePrivateUserData } from "@/services/firebase/user";
import { SpotifyPlaylist } from "@/types/SpotifyPlaylist";
import { showOptionsAlert } from "@/utils/alertModal";
import { haptics } from "@/utils/haptics";

import { useSpotifyAuth } from "./functions/useSpotifyAuth";

interface SpotifySignInButtonProps {
  userId: string;
  signedIn: boolean;
  setSignedIn: (signedIn: boolean) => void;
  setPlaylists: (playlists: SpotifyPlaylist[]) => void;
  getPlaylists: (accessToken: string) => void;
}

export function SpotifySignInButton({
  userId,
  signedIn,
  setSignedIn,
  setPlaylists,
  getPlaylists
}: SpotifySignInButtonProps) {
  const { t } = useTranslation();
  const { promptAsync, resetProcessedResponse } = useSpotifyAuth({
    userId,
    onSuccess: (accessToken) => {
      getPlaylists(accessToken);
      setSignedIn(true);
    }
  });

  const signOutOfSpotify = useCallback(() => {
    haptics.error();
    resetProcessedResponse();
    savePrivateUserData(userId, {
      spotifyData: deleteField() as any
    });
    setSignedIn(false);
    setPlaylists([]);
  }, [userId, setSignedIn, setPlaylists, resetProcessedResponse]);

  const signIntoSpotify = useCallback(() => {
    haptics.success();
    promptAsync();
  }, [promptAsync]);

  const signOutOfSpotifyAlert = useCallback(() => {
    haptics.soft();
    showOptionsAlert(
      t("events.spotify.signOut"),
      t("events.spotify.signOutMessage"),
      [
        {
          text: t("common.cancel"),
          style: "cancel"
        },
        {
          text: t("events.spotify.signOut"),
          style: "destructive",
          onPress: signOutOfSpotify
        }
      ]
    );
  }, [signOutOfSpotify, t]);

  return (
    <TouchableOpacity
      onPress={signedIn ? signOutOfSpotifyAlert : signIntoSpotify}
      hitSlop={getHitSlop("medium")}
    >
      <View style={[padding.mediumWidget, styles.container]}>
        <View style={styles.imageContainer}>
          <Image
            source={require("@/assets/logos/spotify-logo-green.png")}
            style={styles.image}
          />
        </View>

        <Text type="body" style={styles.text}>
          {t(
            signedIn
              ? "events.spotify.signOutOfSpotify"
              : "events.spotify.signIn"
          )}
        </Text>

        {signedIn && (
          <View style={styles.closeButton}>
            <FontAwesome5 name="times" size={24} color="red" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  closeButton: {
    alignItems: "center",
    height: 30,
    justifyContent: "center",
    width: 30
  },
  container: {
    ...card.medium,
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 12
  },
  image: {
    height: 30,
    width: 30
  },
  imageContainer: {
    padding: 12
  },
  text: {
    flex: 1
  }
});
