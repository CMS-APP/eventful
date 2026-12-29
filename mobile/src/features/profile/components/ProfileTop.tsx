import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useEffect, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { ProfileStackParamList } from "@/app/navigation";
import { FollowButton } from "@/components/views/FollowButton";
import { ProfileCard } from "@/components/views/ProfileCard";
import { Button } from "@/design-system/components/buttons/Button";
import { Pill } from "@/design-system/components/feedback/Pill";
import { colors } from "@/design-system/tokens/colors";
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

  return (
    <ProfileCard
      picture={
        <ProfilePicture
          user={user}
          size={96}
          borderColor={colors.white}
          borderWidth={4}
        />
      }
      name={user.name}
      username={user.username}
      badge={
        followsMe && (
          <Pill
            icon="user-check"
            label={t("profile.profileTop.followsYou")}
            backgroundColor={colors.primaryTint + "33"}
            color={colors.primary}
          />
        )
      }
      followers={followers.length}
      following={following.length}
      onFollowersPress={() =>
        navigation.navigate("ProfileFollowers", { user, type: "Followers" })
      }
      onFollowingPress={() =>
        navigation.navigate("ProfileFollowers", { user, type: "Following" })
      }
    >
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
    </ProfileCard>
  );
}

const styles = StyleSheet.create({
  buttons: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 10
  }
});
