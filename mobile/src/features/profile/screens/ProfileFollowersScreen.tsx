import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp, useFocusEffect } from "@react-navigation/native";

import { ProfileStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { UserRowSkeletonList } from "@/components/views/UserRowSkeleton";
import {
  UserWithFollowState,
  getUserFollowers,
  getUserFollowing,
  getUsersFromFollowing,
  getUsersWithFollowState
} from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { ProfileButton } from "../components/ProfileButton";

interface ProfileFollowersScreenProps {
  route: RouteProp<ProfileStackParamList, "ProfileFollowers">;
}

export function ProfileFollowersScreen({ route }: ProfileFollowersScreenProps) {
  const { t } = useTranslation();
  const { user, type } = route.params;
  const userId = useSelector((state: UserState) => state.uid);
  const [rows, setRows] = useState<UserWithFollowState[]>([]);
  const [loading, setLoading] = useState(true);

  const getUsers = useCallback(async () => {
    try {
      const follows =
        type === "Followers"
          ? await getUserFollowers(user.uid)
          : await getUserFollowing(user.uid);
      const users = await getUsersFromFollowing(follows, type);
      setRows(await getUsersWithFollowState(userId, users));
    } catch (error) {
      logError("Error getting users", error);
      showErrorToast(t("profile.profileFollowers.errorGettingUsers"));
    } finally {
      setLoading(false);
    }
  }, [user.uid, userId, type, t]);

  useFocusEffect(
    useCallback(() => {
      getUsers();
    }, [getUsers])
  );

  return (
    <Screen
      header={
        <RootHeader
          title={
            type === "Followers"
              ? t("profile.shared.followers")
              : t("profile.shared.following")
          }
          subTitle={user.name}
          icon="user"
          back={true}
        />
      }
    >
      <View style={styles.usersContainer}>
        {loading ? (
          <UserRowSkeletonList />
        ) : (
          <>
            {rows.length > 0 ? (
              <>
                {rows.map((row) => (
                  <ProfileButton
                    key={row.user.uid}
                    user={row.user}
                    followState={row.followState}
                  />
                ))}
              </>
            ) : (
              <EmptyStateContainer
                title={t("profile.profileFollowers.emptyTitle")}
                description={t("profile.profileFollowers.emptyDescription")}
                icon="user"
              />
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  usersContainer: {
    gap: 12,
    paddingHorizontal: 16
  }
});
