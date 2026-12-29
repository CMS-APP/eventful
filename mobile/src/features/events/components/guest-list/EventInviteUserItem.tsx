import { useTranslation } from "react-i18next";

import { useCallback } from "react";

import { StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { AccountStackParamList } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import type {
  DeleteGuestManual,
  SetResponseManual
} from "@/features/events/components/guest-list/EventInvitesRSVPUserList";
import { ProfilePicture } from "@/features/profile/components/ProfilePicture";
import { trackInviteResponseChanged } from "@/services/analytics/events";
import {
  deleteEventLinkResponse,
  removeGuestFromEvent,
  updateEventLinkResponse
} from "@/services/firebase/invite";
import { AlertOptions } from "@/types/AlertOptions";
import { Event } from "@/types/Event";
import { Invite } from "@/types/Invite";
import { User } from "@/types/User";
import { showOptionsAlert } from "@/utils/alertModal";
import { logError } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

const inviteTypeColors: Record<string, string> = {
  app: colors.primary,
  link: colors.primaryTint,
  manual: colors.primaryTint2
};

interface EventInviteUserItemProps {
  user: User;
  invite: Invite;
  event: Event;
  refreshUsers: () => void;
  deleteGuestManual: DeleteGuestManual;
  setResponseManual: SetResponseManual;
}

export function EventInviteUserItem({
  user,
  invite,
  event,
  refreshUsers,
  deleteGuestManual,
  setResponseManual
}: EventInviteUserItemProps) {
  const { t } = useTranslation();
  const navigation =
    useNavigation() as StackNavigationProp<AccountStackParamList>;
  const appUser = invite.type === "app";

  const handlePress = useCallback(() => {
    if (appUser) {
      navigation.navigate("Profile", {
        screen: "ProfileView",
        params: { user, type: invite.type ?? "app" }
      });
    }
  }, [appUser, navigation, user, invite.type]);

  const deleteGuest = useCallback(async () => {
    if (invite.type === "app") {
      try {
        await removeGuestFromEvent(event, user.uid);
      } catch (error) {
        logError("Error Removing User", error);
        showErrorToast(t("events.removeUser.error"));
      }
    } else if (invite.type === "link") {
      await deleteEventLinkResponse(invite.id);
    } else if (invite.type === "manual") {
      await deleteGuestManual({ user, invite });
    }

    if (refreshUsers) {
      refreshUsers();
    }
  }, [invite, event, user, deleteGuestManual, refreshUsers, t]);

  const moveToResponse = useCallback(
    async (response: string) => {
      if (invite.type === "link") {
        await updateEventLinkResponse(invite.id, response);
      } else if (invite.type === "manual") {
        await setResponseManual({ user, invite }, response);
      }
      trackInviteResponseChanged(response);
      if (refreshUsers) {
        refreshUsers();
      }
    },
    [setResponseManual, user, invite, refreshUsers]
  );

  const onEllipsisPress = useCallback(() => {
    if (appUser) {
      showOptionsAlert(
        t("events.removeUser.title"),
        t("events.removeUser.message"),
        [
          {
            text: t("events.removeUser.title"),
            style: "destructive",
            onPress: deleteGuest
          },
          {
            text: t("common.cancel"),
            style: "cancel"
          }
        ]
      );
    } else {
      const allResponses = ["accept", "maybe", "decline"];
      const newResponses = allResponses.filter(
        (response: string) => response !== invite.response
      );

      let allOptions: AlertOptions[] = [];
      newResponses.forEach((response: string) => {
        allOptions.push({
          text: t(`events.inviteUserItem.moveTo.${response}`),
          onPress: () => {
            moveToResponse(response);
          }
        });
      });

      allOptions.push({
        text: t("common.cancel"),
        style: "cancel",
        onPress: () => {}
      });

      allOptions.push({
        text: t("events.inviteUserItem.removeGuest"),
        style: "destructive",
        onPress: deleteGuest
      });

      showOptionsAlert(
        t("events.inviteUserItem.guestOptionsTitle"),
        t("events.inviteUserItem.selectOption"),
        allOptions
      );
    }
  }, [appUser, invite.response, moveToResponse, deleteGuest, t]);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.touchableContainer}
        onPress={appUser ? handlePress : onEllipsisPress}
        hitSlop={getHitSlop("medium")}
      >
        <View style={styles.userRow}>
          <ProfilePicture
            user={user}
            size={40}
            placeholderColor={inviteTypeColors[invite.type ?? ""]}
          />
          <View style={styles.userInfo}>
            <Text type="subHeader" style={styles.userName}>
              {user.name}
            </Text>
            {appUser && user.username ? (
              <Text
                type="body"
                italic
                color={colors.gray}
                style={[styles.userName, styles.username]}
              >
                @{user.username}
              </Text>
            ) : (
              <Text type="body" color={colors.gray} style={styles.userName}>
                {invite.type &&
                  t(`events.inviteUserItem.inviteType.${invite.type}`, {
                    defaultValue: invite.type
                  })}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onEllipsisPress}
        hitSlop={getHitSlop("medium")}
      >
        <View style={styles.ellipsisButton}>
          <FontAwesome5 name="ellipsis-h" size={18} color={colors.black} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.small,
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    padding: 8
  },
  ellipsisButton: {
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  touchableContainer: {
    flex: 1
  },
  userInfo: {
    flex: 1
  },
  userName: {
    textAlign: "left"
  },
  userRow: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 12
  },
  username: {
    textTransform: "none"
  }
});
