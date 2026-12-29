import { useSelector } from "react-redux";

import { useCallback } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { HomeStackParamList } from "@/app/navigation";
import { FollowButton } from "@/components/views/FollowButton";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { padding } from "@/design-system/tokens/padding";
import { FollowState } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { User } from "@/types/User";

import { ProfilePicture } from "./ProfilePicture";

interface ProfileButtonProps {
  user: User;
  followState?: FollowState;
}

export function ProfileButton({ user, followState }: ProfileButtonProps) {
  const userId = useSelector((state: UserState) => state.uid);
  const navigation = useNavigation() as StackNavigationProp<HomeStackParamList>;

  const handleActionPress = useCallback(() => {
    navigation.navigate("Profile", {
      screen: "ProfileView",
      params: { user }
    });
  }, [user, navigation]);

  return (
    <TouchableOpacity
      onPress={handleActionPress}
      hitSlop={getHitSlop("medium")}
    >
      <View style={[padding.mediumWidget, styles.container]}>
        <ProfilePicture user={user} size={40} />
        <View style={styles.contentContainer}>
          <Text type="body">{user.name}</Text>
          <Text type="body" style={styles.username}>
            {user.username}
          </Text>
        </View>

        {user.uid !== userId && (
          <FollowButton user={user} initialState={followState} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.small,
    flexDirection: "row",
    gap: 12
  },
  contentContainer: {
    alignItems: "flex-start",
    flex: 1
  },
  username: {
    color: colors.gray
  }
});
