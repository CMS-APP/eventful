import { useTranslation } from "react-i18next";

import { useCallback, useEffect } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, HomeStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { readFollowNotification } from "@/services/firebase/user";
import { InAppNotification } from "@/types/InAppNotification";

import { HomeFollowsItem } from "../components/HomeFollowsItem";

interface HomeFollowsScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<HomeStackParamList, "HomeFollows">;
}

export function HomeFollowsScreen({
  navigation,
  route
}: HomeFollowsScreenProps) {
  const { t } = useTranslation();
  const { follows } = route.params || [];

  const markFollowsAsRead = useCallback(async () => {
    const unread = follows.filter((notification) => !notification.read);
    if (unread.length === 0) return;

    for (const notification of unread) {
      await readFollowNotification(notification.id);
    }
  }, [follows]);

  useEffect(() => {
    markFollowsAsRead();
  }, [follows, markFollowsAsRead]);

  return (
    <Screen
      header={
        <RootHeader
          title={t("home.shared.follows")}
          icon="user-plus"
          accountButton={true}
          back={true}
        />
      }
    >
      <View style={styles.container}>
        {follows.length !== 0 ? (
          follows.map((not: InAppNotification) => (
            <HomeFollowsItem key={not.id} notification={not} />
          ))
        ) : (
          <EmptyStateContainer
            title={t("home.follows.emptyTitle")}
            description={t("home.follows.emptyDescription")}
            icon="user-plus"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingHorizontal: 16
  }
});
