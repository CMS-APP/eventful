import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback } from "react";

import { Alert, StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { FontAwesome5 } from "@expo/vector-icons";

import { AppStackParamList } from "@/app/navigation";
import { UserPicture } from "@/components/views/UserPicture";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { ContactIcon } from "@/features/home/components/ContactIcon";
import { useAcceptedGuests } from "@/features/invite/hooks/useAcceptedGuests";
import { getUserInfo } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { EventInvite } from "@/types/EventInvite";
import { User } from "@/types/User";
import { formatDateTime, parseDatabaseDate } from "@/utils/date";
import { haptics } from "@/utils/haptics";

interface ContactInviteItemProps {
  eventInvite: EventInvite;
}

export function ContactInviteItem({ eventInvite }: ContactInviteItemProps) {
  const { t } = useTranslation();
  const event = eventInvite.event;
  const invite = eventInvite.invite;
  const response = invite.response;
  const userId = useSelector((state: UserState) => state.uid);
  const navigation = useNavigation() as StackNavigationProp<AppStackParamList>;
  const accepted = useAcceptedGuests(event?.id);

  const viewEvent = useCallback(async () => {
    if (!event) {
      return;
    }

    const host = (await getUserInfo(event.userId)) as User;
    haptics.soft();

    if (host) {
      navigation.navigate("EventInvite", {
        invite: { ...invite, response },
        event,
        host
      });
    } else {
      Alert.alert(t("common.error"), t("contacts.inviteItem.hostNotFound"));
    }
  }, [event, invite, response, navigation, t]);

  if (!event) {
    return null;
  }

  const goingList = accepted.filter((guest) => guest.uid !== userId);
  const goingPics = goingList.slice(0, 4);
  const remainder = goingList.length - goingPics.length;

  const date = parseDatabaseDate(event.date);

  const dateString = formatDateTime(date);

  return (
    <TouchableOpacity onPress={viewEvent} hitSlop={getHitSlop("medium")}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <UserPicture uid={event.userId} size={50} />
          <View style={styles.iconsContainer}>
            <FontAwesome5
              name={"check"}
              size={16}
              color={response === "accept" ? colors.primary : colors.gray}
            />
            <FontAwesome5
              name={"question"}
              size={16}
              color={response === "maybe" ? colors.secondary : colors.gray}
            />
            <FontAwesome5
              name={"times"}
              size={16}
              color={response === "decline" ? colors.tertiary : colors.gray}
            />
          </View>
        </View>

        <View>
          <Text type="subHeader" style={styles.eventName}>
            {event.name.trim() || t("contacts.shared.eventFallback")}
          </Text>
          <Text type="body">{dateString}</Text>
        </View>

        {goingPics.length > 0 && (
          <View>
            <Text type="body">{t("contacts.inviteItem.going")}</Text>
            <View style={styles.invitedPicsRow}>
              {goingPics.map((guest, index) => (
                <ContactIcon
                  key={guest.uid ?? `${guest.name}-${index}`}
                  user={{ uid: guest.uid ?? "", name: guest.name } as User}
                  type={guest.uid ? "app" : "manual"}
                  size={30}
                />
              ))}

              {remainder > 0 && (
                <View style={styles.remainderContainer}>
                  <Text type="body" style={styles.remainderText}>
                    +{remainder}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    ...card.medium,
    gap: 6,
    padding: 12
  },
  eventName: {
    textAlign: "left"
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row"
  },
  iconsContainer: {
    alignItems: "center",
    gap: 2.5,
    marginLeft: 6
  },
  invitedPicsRow: {
    flexDirection: "row",
    gap: 6
  },
  remainderContainer: {
    alignItems: "center",
    backgroundColor: colors.primaryTint,
    borderRadius: 15,
    height: 30,
    justifyContent: "center",
    width: 30
  },
  remainderText: {
    color: colors.white
  }
});
