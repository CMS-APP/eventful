import { useDispatch, useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { Alert } from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import i18n from "@/locale/i18n";
import { savePrivateUserData } from "@/services/firebase/user";
import {
  clearCache as clearImageCache,
  getCacheSize
} from "@/services/local/cache";
import { UserState, clearSpotifyData } from "@/store/UserSlice";
import { showOptionsAlert } from "@/utils/alertModal";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

export function useDataActions() {
  const userId = useSelector((state: UserState) => state.uid);
  const dispatch = useDispatch();

  const [clearingCache, setClearingCache] = useState(false);
  const [resettingSpotify, setResettingSpotify] = useState(false);
  const [cacheSize, setCacheSize] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setCacheSize(getCacheSize());
    }, [])
  );

  const handleClearCache = useCallback(async () => {
    try {
      setClearingCache(true);
      await clearImageCache();
      setCacheSize(getCacheSize());
      Alert.alert(
        i18n.t("common.success"),
        i18n.t("settings.dataActions.cacheCleared")
      );
    } catch {
      log("Error Clearing Cache", "error");
      showErrorToast(i18n.t("settings.dataActions.errorClearingCache"));
    } finally {
      setClearingCache(false);
    }
  }, []);

  const clearCacheAlert = useCallback(() => {
    showOptionsAlert(
      i18n.t("settings.dataSettings.clearCache"),
      i18n.t("settings.dataActions.clearCacheConfirm"),
      [
        { text: i18n.t("common.cancel"), style: "cancel" },
        {
          text: i18n.t("common.yes"),
          style: "destructive",
          onPress: handleClearCache
        }
      ]
    );
  }, [handleClearCache]);

  const resetSpotifyData = useCallback(async () => {
    try {
      setResettingSpotify(true);
      await savePrivateUserData(userId, {
        spotifyData: {
          spotifyAccessToken: "",
          spotifyExpirationDate: ""
        }
      });
      dispatch(clearSpotifyData());
      Alert.alert(
        i18n.t("common.success"),
        i18n.t("settings.dataActions.spotifyDataReset")
      );
    } catch (error) {
      log(`Error Resetting Spotify Data: ${error}`, "error");
      showErrorToast(i18n.t("settings.dataActions.errorResettingSpotify"));
    } finally {
      setResettingSpotify(false);
    }
  }, [dispatch, userId]);

  const resetSpotifyDataAlert = useCallback(() => {
    showOptionsAlert(
      i18n.t("settings.dataSettings.resetSpotifyData"),
      i18n.t("settings.dataActions.resetSpotifyConfirm"),
      [
        { text: i18n.t("common.cancel"), style: "cancel" },
        {
          text: i18n.t("common.yes"),
          style: "destructive",
          onPress: resetSpotifyData
        }
      ]
    );
  }, [resetSpotifyData]);

  return {
    cacheSize,
    clearCacheAlert,
    clearingCache,
    resetSpotifyDataAlert,
    resettingSpotify
  };
}
