import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useEffect, useState } from "react";

import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View
} from "react-native";

import { StackNavigationProp } from "@react-navigation/stack";

import { useNetwork } from "@/app/context/network/NetworkContext";
import { AllStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { colors } from "@/design-system/tokens/colors";
import { PollView } from "@/features/inspiration/components/PollView";
import { PostsView } from "@/features/inspiration/posts/PostsView";
import { isUserAdmin } from "@/services/firebase/backend";
import { UserState } from "@/store/UserSlice";

import { HomeButtons } from "../components/HomeButtons";
import { HomeNextEvent } from "../components/HomeNextEvent";

interface HomeScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

export function HomeScreen(_: HomeScreenProps) {
  const { t } = useTranslation();
  const [scrollY, setScrollY] = useState(0);
  const uid = useSelector((state: UserState) => state.uid);
  const [isAdmin, setIsAdmin] = useState(false);
  const { isOnline } = useNetwork();

  const checkIsAdmin = useCallback(async () => {
    setIsAdmin(await isUserAdmin().catch(() => false));
  }, []);

  useEffect(() => {
    if (uid && isOnline) {
      (async () => {
        await checkIsAdmin();
      })();
    }
  }, [checkIsAdmin, uid, isOnline]);

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const yOffset = event.nativeEvent.contentOffset.y;
    if (yOffset < 0) {
      setScrollY(-yOffset);
    }
  }

  return (
    <Screen
      header={
        <RootHeader
          title={t("home.home.title")}
          accountButton={true}
          icon="home"
        />
      }
      handleScroll={handleScroll}
    >
      <View style={styles.container}>
        <View style={styles.bottomOverscroll} />

        <HomeButtons scrollY={scrollY} />

        <HomeNextEvent event={null} />

        <View style={styles.feedContainer}>
          <PollView isAdmin={isAdmin} />
          <PostsView isAdmin={isAdmin} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bottomOverscroll: {
    backgroundColor: colors.lightGray,
    height: 1000,
    left: 0,
    position: "absolute",
    right: 0,
    top: "100%"
  },
  container: {
    backgroundColor: colors.lightGray
  },
  feedContainer: {
    gap: 12,
    marginHorizontal: 24,
    marginTop: 12
  }
});
