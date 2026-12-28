import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { View } from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { Button } from "@/design-system/components/buttons/Button";
import { colors } from "@/design-system/tokens/colors";
import { trackUserFollowed } from "@/services/analytics/events";
import {
  followUser,
  isFollowingUser,
  unFollowUser
} from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { User } from "@/types/User";
import { showOptionsAlert } from "@/utils/alertModal";
import { haptics } from "@/utils/haptics";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";
import { isValidUserId } from "@/utils/userId";

type FollowStatus = "follow" | "followBack" | "following";

interface FollowButtonProps {
  user: User;
  flex?: number | undefined;
  onFollowingChange?: (isFollowing: boolean) => void;
}

export function FollowButton({
  user,
  flex = undefined,
  onFollowingChange
}: FollowButtonProps) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<FollowStatus>("follow");
  const [isFollowingMe, setIsFollowingMe] = useState(false);
  const userId = useSelector((state: UserState) => state.uid);

  const handleUnfollow = useCallback(async () => {
    try {
      await unFollowUser(userId, user.uid);
      haptics.error();
      setStatus(isFollowingMe ? "followBack" : "follow");
      onFollowingChange?.(false);
    } catch {
      logError("Failed to unfollow user");
      showErrorToast(t("components.followButton.failedToUnfollow"));
    }
  }, [userId, user.uid, isFollowingMe, onFollowingChange, t]);

  const unFollowUserAlert = useCallback(async () => {
    showOptionsAlert(
      t("components.followButton.unfollowTitle"),
      t("components.followButton.unfollowMessage"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("components.followButton.unfollow"),
          style: "destructive",
          onPress: handleUnfollow
        }
      ]
    );
  }, [handleUnfollow, t]);

  const fetchData = useCallback(async () => {
    if (!isValidUserId(userId)) return;

    const [isFollowing, followingMe] = await Promise.all([
      isFollowingUser(userId, user.uid),
      isFollowingUser(user.uid, userId)
    ]);

    setIsFollowingMe(followingMe);
    setStatus(
      isFollowing ? "following" : followingMe ? "followBack" : "follow"
    );
    onFollowingChange?.(isFollowing);
  }, [userId, user.uid, onFollowingChange]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handlePress = useCallback(async () => {
    if (status !== "following") {
      haptics.success();
      setStatus("following");
      onFollowingChange?.(true);
      await followUser(userId, user.uid);
      trackUserFollowed();
    } else {
      await unFollowUserAlert();
    }
  }, [status, userId, user.uid, unFollowUserAlert, onFollowingChange]);

  if (user.uid === userId) {
    return null;
  }

  return (
    <View style={flex ? { flex: flex } : undefined}>
      <Button
        size="small"
        text={t(`components.followButton.${status}`)}
        onPress={handlePress}
        color={status === "following" ? colors.white : colors.primary}
        textColor={status === "following" ? colors.primary : colors.white}
        flex={flex}
        leadingIcon={status === "following" ? "check" : "user-plus"}
      />
    </View>
  );
}
