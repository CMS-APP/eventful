import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useEffect, useState } from "react";

import { Alert, StyleSheet, TouchableOpacity, View } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList, MainStackParamList } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { getHitSlop } from "@/design-system/tokens/hitSlop";
import { getInviteFromDatabase } from "@/services/firebase/invite";
import { getUserInfo } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { Event } from "@/types/Event";
import { User } from "@/types/User";
import { isActiveEvent, parseDatabaseDate } from "@/utils/date";
import { haptics } from "@/utils/haptics";

interface EventItemProps {
  index: number;
  event: Event;
}

export function EventItem({ index, event }: EventItemProps) {
  const { t } = useTranslation();
  const userId = useSelector((state: UserState) => state.uid);
  const [userDetails, setUserDetails] = useState<User | null>(null);
  const navigationEvents =
    useNavigation() as StackNavigationProp<MainStackParamList>;
  const navigationApp =
    useNavigation() as StackNavigationProp<AppStackParamList>;

  const fetchUserDetails = useCallback(async () => {
    const userDetails = await getUserInfo(event.userId);
    setUserDetails(userDetails);
  }, [event.userId]);

  useEffect(() => {
    if (userId && event.userId !== userId) {
      (async () => {
        await fetchUserDetails();
      })();
    }
  }, [event, userId, fetchUserDetails]);

  async function navigateToEvent() {
    haptics.soft();
    const userDetails = await getUserInfo(event.userId);
    if (event.userId === userId) {
      navigationEvents.reset({
        index: 0,
        routes: [{ name: "Events" }]
      });

      setTimeout(() => {
        navigationEvents.navigate("Events", {
          screen: "EventEdit",
          params: { event, returnTo: "Calendar" }
        });
      }, 100);
    } else if (event.userId !== userId && isActiveEvent(event)) {
      const invite = await getInviteFromDatabase(event, userId);
      if (invite && userDetails) {
        navigationApp.navigate("EventInvite", {
          invite,
          event,
          host: userDetails
        });
      } else {
        Alert.alert(
          t("calendar.shared.inviteNotFoundTitle"),
          t("calendar.shared.inviteNotFoundMessage"),
          [{ text: t("common.ok") }]
        );
      }
    } else if (event.userId !== userId && userDetails) {
      Alert.alert(
        t("calendar.shared.pastEventTitle"),
        t("calendar.shared.pastEventMessage"),
        [{ text: t("common.ok") }]
      );
    }
  }

  function getDateString() {
    const startDate = parseDatabaseDate(event.date);
    const day = startDate.getDate();

    if (event.endDate) {
      const endDate = parseDatabaseDate(event.endDate);
      const endDay = endDate.getDate();

      if (day === endDay) {
        return `${day}`;
      } else {
        return `${day} - ${endDay}`;
      }
    } else {
      return `${day}`;
    }
  }

  return (
    <TouchableOpacity
      key={index}
      onPress={navigateToEvent}
      hitSlop={getHitSlop("medium")}
    >
      <View style={styles.eventContainer}>
        <Text
          type="header"
          color={colors.primary}
          style={
            event.endDate
              ? styles.eventDayTextWithEndDate
              : styles.eventDayTextDefault
          }
        >
          {getDateString()}
        </Text>
        <View style={styles.eventInfoContainer}>
          <Text type="body" style={styles.eventNameText} numberOfLines={1}>
            {event.name.trim() || t("calendar.shared.eventFallback")}
          </Text>
          {event.userId !== userId && userDetails && (
            <Text
              type="body"
              italic
              style={styles.hostInfoText}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {userDetails.name} ({userDetails.username})
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  eventContainer: {
    ...card.medium,
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    padding: 16
  },
  eventDayTextDefault: {
    fontSize: 24
  },
  eventDayTextWithEndDate: {
    fontSize: 24
  },
  eventInfoContainer: {
    flex: 1
  },
  eventNameText: {
    color: colors.black,
    flexWrap: "wrap",
    fontSize: 14
  },
  hostInfoText: {
    color: colors.gray
  }
});
