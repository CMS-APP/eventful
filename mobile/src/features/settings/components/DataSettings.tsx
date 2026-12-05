import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import * as Application from "expo-application";

import { AppStackParamList } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { useDataActions } from "@/features/settings/hooks/useDataActions";
import { useDeleteAccount } from "@/features/settings/hooks/useDeleteAccount";
import i18n from "@/locale/i18n";

import { SettingsCard } from "./SettingsCard";
import { SettingsPasswordModal } from "./SettingsPasswordModal";
import { SettingsSectionHeader } from "./SettingsSectionHeader";

function formatCacheSize(bytes: number): string {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes < 1) {
    return i18n.t("settings.dataSettings.cacheSizeUnderOneMb");
  }
  return i18n.t("settings.dataSettings.cacheSizeMb", {
    size: Math.round(megabytes)
  });
}

export function DataSettings() {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<AppStackParamList>>();

  const {
    cacheSize,
    clearCacheAlert,
    clearingCache,
    resetSpotifyDataAlert,
    resettingSpotify
  } = useDataActions();

  const {
    handleDeleteAccount,
    deleting,
    presentPasswordModal,
    setPresentPasswordModal,
    inputText,
    setInputText,
    deleteAccount
  } = useDeleteAccount();

  const openPrivacyPolicy = () => {
    navigation.navigate("WebView", {
      title: t("auth.legal.privacyPolicy"),
      uri: "https://app.eventfulapp.com/about/privacy-headerless"
    });
  };

  const openFeedback = () => {
    navigation.navigate("Feedback");
  };

  return (
    <View style={styles.container}>
      <SettingsPasswordModal
        presentPasswordModal={presentPasswordModal}
        setPresentPasswordModal={setPresentPasswordModal}
        inputText={inputText}
        setInputText={setInputText}
        submitFunction={deleteAccount}
      />

      <View style={styles.section}>
        <SettingsSectionHeader title={t("settings.dataSettings.dataSection")} />
        <SettingsCard
          rows={[
            {
              icon: "spotify",
              label: t("settings.dataSettings.resetSpotifyData"),
              onPress: resetSpotifyDataAlert,
              showChevron: false,
              loading: resettingSpotify
            },
            {
              icon: "database",
              label: t("settings.dataSettings.clearCache"),
              value: formatCacheSize(cacheSize),
              onPress: clearCacheAlert,
              showChevron: false,
              loading: clearingCache
            }
          ]}
        />
      </View>

      <View style={styles.section}>
        <SettingsSectionHeader
          title={t("settings.dataSettings.supportSection")}
        />
        <SettingsCard
          rows={[
            {
              icon: "comment-dots",
              label: t("settings.dataSettings.appFeedback"),
              onPress: openFeedback
            },
            {
              icon: "lock",
              label: t("auth.legal.privacyPolicy"),
              onPress: openPrivacyPolicy
            }
          ]}
        />
      </View>

      <View style={styles.section}>
        <SettingsSectionHeader
          title={t("settings.dataSettings.accountActionsSection")}
        />
        <SettingsCard
          rows={[
            {
              icon: "trash-alt",
              label: t("settings.dataSettings.deleteAccount"),
              onPress: handleDeleteAccount,
              showChevron: false,
              destructive: true,
              loading: deleting
            }
          ]}
        />
        <Text type="caption" color={colors.gray} style={styles.disclaimer}>
          {t("settings.dataSettings.deleteAccountDisclaimer")}
        </Text>
      </View>

      <Text type="body" color={colors.gray} style={styles.version}>
        {t("settings.dataSettings.appVersion", {
          version: Application.nativeApplicationVersion,
          build: Application.nativeBuildVersion
        })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
    marginTop: 20
  },
  disclaimer: {
    marginTop: 4,
    paddingHorizontal: 4
  },
  section: {
    gap: 8
  },
  version: {
    textAlign: "center"
  }
});
