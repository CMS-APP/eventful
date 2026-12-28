import { useCallback, useState } from "react";

import { Alert } from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import i18n from "@/locale/i18n";
import {
  clearCache as clearImageCache,
  getCacheSize
} from "@/services/local/cache";
import { showOptionsAlert } from "@/utils/alertModal";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

export function useDataActions() {
  const [clearingCache, setClearingCache] = useState(false);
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
      logError("Error Clearing Cache");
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

  return {
    cacheSize,
    clearCacheAlert,
    clearingCache
  };
}
