import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useEffect, useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { ProfileStackParamList } from "@/app/navigation";
import { FollowButton } from "@/components/views/FollowButton";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import {
  getUserFollowers,
  getUserFollowing,
  isFollowingUser
} from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { Follower } from "@/types/Follower";
import { User } from "@/types/User";
import { isValidUserId } from "@/utils/userId";

import { ProfilePicture } from "./ProfilePicture";

export function ProfileTop({ user }: { user: User }) {
  const { t } = useTranslation();
  const userId = useSelector((state: UserState) => state.uid);

  const [isFollowing, setIsFollowing] = useState(false);
  const [followsMe, setFollowsMe] = useState(false);
  const [followers, setFollowers] = useState<Follower[]>([]);
  const [following, setFollowing] = useState<Follower[]>([]);

  const navigation =
    useNavigation<StackNavigationProp<ProfileStackParamList>>();

  const checkIsFollowing = useCallback(async () => {
    if (!isValidUserId(userId)) return;

    const [isFollowing, followsMe] = await Promise.all([
      isFollowingUser(userId, user.uid),
      isFollowingUser(user.uid, userId)
    ]);
    setIsFollowing(isFollowing);
    setFollowsMe(followsMe);
  }, [userId, user.uid]);

  const getUsers = useCallback(async () => {
    const followers = await getUserFollowers(user.uid);
    const following = await getUserFollowing(user.uid);
    setFollowers(followers);
    setFollowing(following);
  }, [user.uid]);

  useEffect(() => {
    (async () => {
      getUsers();
      checkIsFollowing();
    })();
  }, [getUsers, checkIsFollowing]);

  function renderStat(
    type: "Followers" | "Following",
    label: string,
    count: number,
    divider?: boolean
  ) {
    return (
      <TouchableOpacity
        style={[styles.stat, divider && styles.statDivider]}
        onPress={() => navigation.navigate("ProfileFollowers", { user, type })}
        hitSlop={getHitSlop("small")}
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
    <View style={styles.card}>
      <ProfilePicture
        user={user}
        size={96}
        borderColor={colors.white}
        borderWidth={4}
      />

      <View style={styles.identity}>
        <Text type="header" color={colors.black} center>
          {user.name}
        </Text>
        <Text
          type="body"
          italic
          color={colors.primaryTint3}
          style={styles.noTransform}
        >
          @{user.username}
        </Text>
      </View>

      {followsMe && (
        <View style={styles.pill}>
          <FontAwesome5 name="user-check" size={10} color={colors.primary} />
          <Text type="caption" color={colors.primary}>
            {t("profile.profileTop.followsYou")}
          </Text>
        </View>
      )}

      <View style={styles.stats}>
        {renderStat(
          "Followers",
          t("profile.shared.followers"),
          followers.length
        )}
        {renderStat(
          "Following",
          t("profile.shared.following"),
          following.length,
          true
        )}
      </View>

      <View style={styles.buttons}>
        <FollowButton user={user} flex={1} onFollowingChange={setIsFollowing} />
        {isFollowing && (
          <Button
            size="small"
            text={t("profile.profileTop.invite")}
            onPress={() =>
              navigation.navigate("ProfileInvite", { user: user as User })
            }
            color={colors.primary}
            textColor={colors.white}
            flex={1}
            leadingIcon="calendar-plus"
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  buttons: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 10
  },
  card: {
    ...card.medium,
    alignItems: "center",
    borderRadius: 24,
    gap: 14,
    paddingBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 24
  },
  identity: {
    alignItems: "center",
    gap: 4
  },
  noTransform: {
    textTransform: "none"
  },
  pill: {
    alignItems: "center",
    backgroundColor: colors.primaryTint + "33",
    borderRadius: 13,
    flexDirection: "row",
    gap: 6,
    height: 26,
    paddingHorizontal: 12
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
