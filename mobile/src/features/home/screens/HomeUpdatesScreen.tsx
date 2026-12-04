import { useTranslation } from "react-i18next";

import { useCallback, useEffect } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, HomeStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { colors } from "@/design-system/tokens/colors";
import { readUpdateNotification } from "@/services/firebase/user";
import { InAppNotification } from "@/types/InAppNotification";

import { HomeUpdateItem } from "../components/HomeUpdateItem";

interface HomeUpdatesScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<HomeStackParamList, "HomeUpdates">;
}

export function HomeUpdatesScreen({
  navigation,
  route
}: HomeUpdatesScreenProps) {
  const { t } = useTranslation();
  const { updates } = route.params || [];

  const markUpdatesAsRead = useCallback(async () => {
    const unread = updates.filter((update) => !update.read);
    if (unread.length === 0) return;

    for (const update of unread) {
      await readUpdateNotification(update.id);
    }
  }, [updates]);

  useEffect(() => {
    markUpdatesAsRead();
  }, [updates, markUpdatesAsRead]);

  return (
    <Screen
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("home.shared.updates"),
          color: colors.white,
          backgroundColor: colors.primary,
          icon: "bell",
          backAction: true
        }
      }}
      contentConfig={{
        tabBarPresent: true
      }}
    >
      <View style={styles.container}>
        {updates && updates.length !== 0 ? (
          updates.map((update: InAppNotification) => (
            <HomeUpdateItem key={update.id} update={update} />
          ))
        ) : (
          <EmptyStateContainer
            title={t("home.updates.emptyTitle")}
            description={t("home.updates.emptyDescription")}
            icon="bell"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginTop: 52,
    paddingHorizontal: 16
  }
});
