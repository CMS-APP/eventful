import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import * as Application from "expo-application";

import { AccountStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { ProfileCard } from "@/components/views/ProfileCard";
import { Pill } from "@/design-system/components/feedback/Pill";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { getUserFollowers, getUserFollowing } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { haptics } from "@/utils/haptics";

import { AccountButtons } from "../components/AccountButtons";
import { AccountPicture } from "../components/AccountPicture";

type ContactSection = "Followers" | "Following";

export function AccountScreen() {
  const { t } = useTranslation();
  const userId = useSelector((state: UserState) => state.uid);
  const name = useSelector((state: UserState) => state.name);
  const username = useSelector((state: UserState) => state.username);
  const email = useSelector((state: UserState) => state.email);
  const photoBooth = useSelector((state: UserState) => state.photoBooth);
  const premium = useSelector((state: UserState) => state.premium);
  const navigation =
    useNavigation<StackNavigationProp<AccountStackParamList>>();

  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!userId || userId === "null") return;
      getUserFollowers(userId).then((list) => setFollowers(list.length));
      getUserFollowing(userId).then((list) => setFollowing(list.length));
    }, [userId])
  );

  const paid = photoBooth || premium;
  const planName = t(
    photoBooth
      ? "paywall.plans.photoBooth"
      : premium
        ? "paywall.plans.premium"
        : "paywall.plans.free"
  );

  function goToContactSection(type: ContactSection) {
    haptics.soft();
    navigation.navigate("Profile", {
      screen: "ProfileFollowers",
      params: { type, user: { uid: userId, name } }
    });
  }

  return (
    <Screen header={<StackHeader title={t("account.accountScreen.title")} />}>
      <View style={styles.container}>
        <ProfileCard
          picture={<AccountPicture />}
          name={name}
          username={username}
          email={email}
          badge={
            <Pill
              icon={paid ? "crown" : undefined}
              label={planName}
              backgroundColor={
                paid ? colors.secondary + "33" : colors.lightGray
              }
              color={colors.darkGray}
            />
          }
          followers={followers}
          following={following}
          onFollowersPress={() => goToContactSection("Followers")}
          onFollowingPress={() => goToContactSection("Following")}
        />

        <AccountButtons />

        <Text type="caption" color={colors.gray} center>
          {t("settings.dataSettings.appVersion", {
            version: Application.nativeApplicationVersion,
            build: Application.nativeBuildVersion
          })}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingHorizontal: 24
  }
});
