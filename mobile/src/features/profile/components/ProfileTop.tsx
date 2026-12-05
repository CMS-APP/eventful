import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useEffect, useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { ProfileStackParamList } from "@/app/navigation";
import { ArcCutout } from "@/components/views/ArcCutout";
import { FollowButton } from "@/components/views/FollowButton";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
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
  const [followers, setFollowers] = useState<Follower[]>([]);
  const [following, setFollowing] = useState<Follower[]>([]);

  const navigation =
    useNavigation<StackNavigationProp<ProfileStackParamList>>();

  const checkIsFollowing = useCallback(async () => {
    if (!isValidUserId(userId)) return;

    const isFollowing = await isFollowingUser(userId, user.uid);
    setIsFollowing(isFollowing);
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

  function followText(
    type: "Followers" | "Following",
    label: string,
    length: number
  ) {
    return (
      <TouchableOpacity
        style={styles.followButton}
        onPress={() =>
          (
            navigation as any as StackNavigationProp<ProfileStackParamList>
          ).navigate("ProfileFollowers", { user, type })
        }
        hitSlop={getHitSlop("large")}
      >
        <View style={styles.followButtonContent}>
          <Text type="body" color={colors.white}>
            {label}
          </Text>
          <Text type="subHeader" color={colors.white}>
            {length}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  function inviteToEvent() {
    navigation.navigate("ProfileInvite", { user: user as User });
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsContainer}>
        {followText(
          "Followers",
          t("profile.shared.followers"),
          followers.length
        )}
        <ProfilePicture user={user} size={100} />
        {followText(
          "Following",
          t("profile.shared.following"),
          following.length
        )}
      </View>

      <View style={styles.nameContainer}>
        <Text type="subHeader" color={colors.white}>
          {user.name}
        </Text>
        <Text type="body" color={colors.gray}>
          {t("profile.profileTop.username", { username: user.username })}
        </Text>
      </View>

      <View style={styles.buttonsContainer}>
        <FollowButton user={user} flex={1} onFollowingChange={setIsFollowing} />

        {isFollowing && (
          <Button
            size="small"
            text={t("profile.profileTop.inviteToEvent")}
            onPress={inviteToEvent}
            color={colors.primaryTint}
            textColor={colors.white}
            flex={1}
            leadingIcon="calendar-plus"
          />
        )}
      </View>

      <View style={styles.arcCutout}>
        <ArcCutout color={colors.white} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  arcCutout: {
    bottom: 40,
    position: "absolute",
    right: 0
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    marginHorizontal: 24,
    marginTop: 24
  },
  container: {
    backgroundColor: colors.primary,
    paddingBottom: 24
  },
  followButton: {
    flex: 1
  },
  followButtonContent: {
    alignItems: "center"
  },
  nameContainer: {
    alignItems: "center",
    justifyContent: "center"
  },
  statsContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 20
  }
});
