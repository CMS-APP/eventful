import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useState } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AccountStackParamList } from "@/app/navigation";
import { FollowButton } from "@/components/views/FollowButton";
import { Button } from "@/design-system/components/buttons/Button";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { padding } from "@/design-system/tokens/padding";
import { InviteGuest } from "@/features/events/hooks/useEventInviteFollowing";
import { ProfilePicture } from "@/features/profile/components/ProfilePicture";
import { removeGuestFromEvent, sendInvite } from "@/services/firebase/invite";
import { deleteUpdateNotification } from "@/services/firebase/notifications";
import { FollowState } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { Event } from "@/types/Event";
import { showOptionsAlert } from "@/utils/alertModal";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

interface EventInviteGuestItemProps {
  guest: InviteGuest;
  event: Event;
  refreshInvites: () => void;
  followState?: FollowState;
}

export function EventInviteGuestItem({
  guest,
  event,
  refreshInvites,
  followState
}: EventInviteGuestItemProps) {
  const { t } = useTranslation();
  const { user } = guest;
  const guestId = user.uid;
  const userId = useSelector((state: UserState) => state.uid);
  const navigation =
    useNavigation() as StackNavigationProp<AccountStackParamList>;
  const [invited, setInvited] = useState(guest.invited);
  const [processing, setProcessing] = useState(false);
  const [following, setFollowing] = useState(followState?.isFollowing ?? true);

  const removeUserFromEvent = useCallback(async () => {
    setProcessing(true);
    try {
      await removeGuestFromEvent(event, guestId);
      setInvited(false);
      await deleteUpdateNotification(userId, guestId, event.id);
      refreshInvites();
    } catch (error) {
      logError("Error Removing User", error);
      showErrorToast(t("events.removeUser.error"));
    } finally {
      setProcessing(false);
    }
  }, [event, guestId, userId, refreshInvites, t]);

  const removeUserAlert = useCallback(() => {
    showOptionsAlert(
      t("events.removeUser.title"),
      t("events.removeUser.message"),
      [
        {
          text: t("common.cancel"),
          style: "cancel"
        },
        {
          text: t("common.remove"),
          style: "destructive",
          onPress: removeUserFromEvent
        }
      ]
    );
  }, [removeUserFromEvent, t]);

  const inviteUser = useCallback(async () => {
    if (invited) {
      removeUserAlert();
      return;
    }

    setProcessing(true);
    setInvited(true);
    try {
      await sendInvite(user, event);
      refreshInvites();
    } catch (error) {
      setInvited(false);
      logError("Error Inviting User", error);
      showErrorToast(t("invite.eventCard.inviteError"));
    } finally {
      setProcessing(false);
    }
  }, [invited, user, event, removeUserAlert, refreshInvites, t]);

  const handlePress = useCallback(() => {
    navigation.navigate("Profile", {
      screen: "ProfileView",
      params: { user, type: "user" }
    });
  }, [user, navigation]);

  return (
    <TouchableOpacity
      style={styles.touchable}
      onPress={handlePress}
      hitSlop={getHitSlop("medium")}
    >
      <View style={[padding.mediumWidget, styles.container]}>
        <View style={styles.userRow}>
          <ProfilePicture size={36} user={user} />
          <View style={styles.userInfo}>
            <Text type="body" style={styles.userName}>
              {user.name}
            </Text>
            <Text type="body" italic style={styles.username}>
              {user.username}
            </Text>
          </View>

          {following ? (
            <Button
              text={t(invited ? "common.remove" : "events.inviteGuests.invite")}
              leadingIcon={invited ? "user-times" : "user-plus"}
              onPress={inviteUser}
              color={invited ? colors.primaryTint : colors.secondary}
              textColor={colors.white}
              size="small"
              disabled={processing}
              loading={processing}
            />
          ) : (
            <FollowButton
              user={user}
              initialState={followState}
              onFollowingChange={setFollowing}
            />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.small,
    width: "100%"
  },
  touchable: {
    width: "100%"
  },
  userInfo: {
    flex: 1
  },
  userName: {
    textTransform: "capitalize"
  },
  userRow: {
    alignItems: "center",
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 12
  },
  username: {
    color: colors.gray,
    textTransform: "lowercase"
  }
});
