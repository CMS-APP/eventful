import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { RootHeader } from "@/components/new/RootHeader";
import { Screen } from "@/components/new/Screen";

import { AccountSettings } from "../components/AccountSettings";
import { DataSettings } from "../components/DataSettings";

export function SettingsScreen() {
  const { t } = useTranslation();
  return (
    <Screen
      header={
        <RootHeader title={t("common.settings")} icon="cog" back={true} />
      }
    >
      <View style={styles.container}>
        <AccountSettings />
        <DataSettings />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
    paddingHorizontal: 16
  }
});
