import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import * as Application from "expo-application";

import { AccountStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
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

  function renderStat(
    type: ContactSection,
    label: string,
    count: number,
    divider?: boolean
  ) {
    return (
      <TouchableOpacity
        onPress={() => goToContactSection(type)}
        hitSlop={getHitSlop("small")}
        style={[styles.stat, divider && styles.statDivider]}
      >
        <Text type="header" color={colors.primary}>
          {count}
        </Text>
        <Text type="caption" color={colors.primaryTint3}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <Screen header={<StackHeader title={t("account.accountScreen.title")} />}>
      <View style={styles.container}>
        <View style={styles.profileCard}>
          <AccountPicture />

          <View style={styles.identity}>
            <Text type="header" color={colors.black} center>
              {name}
            </Text>
            <Text
              type="body"
              italic
              color={colors.primaryTint3}
              style={styles.noTransform}
            >
              @{username}
            </Text>
            <Text type="caption" italic style={styles.email}>
              {email}
            </Text>
          </View>

          <View style={[styles.planPill, paid && styles.planPillPaid]}>
            {paid && (
              <FontAwesome5 name="crown" size={10} color={colors.secondary} />
            )}
            <Text type="caption" color={colors.darkGray}>
              {planName}
            </Text>
          </View>

          <View style={styles.stats}>
            {renderStat("Followers", t("profile.shared.followers"), followers)}
            {renderStat(
              "Following",
              t("profile.shared.following"),
              following,
              true
            )}
          </View>
        </View>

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
  },
  email: {
    color: colors.gray,
    textTransform: "none"
  },
  identity: {
    alignItems: "center",
    gap: 4
  },
  noTransform: {
    textTransform: "none"
  },
  planPill: {
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderRadius: 13,
    flexDirection: "row",
    gap: 6,
    height: 26,
    paddingHorizontal: 12
  },
  planPillPaid: {
    backgroundColor: colors.secondary + "33"
  },
  profileCard: {
    ...card.medium,
    alignItems: "center",
    borderRadius: 24,
    gap: 14,
    paddingBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 24
  },
  stat: {
    alignItems: "center",
    flex: 1,
    gap: 2
  },
  statDivider: {
    borderLeftColor: colors.lightGray,
    borderLeftWidth: 1
  },
  stats: {
    alignSelf: "stretch",
    borderTopColor: colors.lightGray,
    borderTopWidth: 1,
    flexDirection: "row",
    paddingTop: 14
  }
});
