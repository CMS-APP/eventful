import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useMemo } from "react";

import { Alert, StyleSheet, View } from "react-native";

import { StackActions } from "@react-navigation/native";

import { buildNestedResetState, navigationRef } from "@/app/navigation";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import {
  calculateEventActiveDays,
  getCalendarWeeks
} from "@/features/calendar/utils/calendar";
import { getInviteFromDatabase } from "@/services/firebase/invite";
import { getUserInfo } from "@/services/firebase/user";
import { UserState } from "@/store/UserSlice";
import { CalendarDate } from "@/types/CalendarDate";
import { Event } from "@/types/Event";
import { dateIsInEvent, isActiveEvent, parseDatabaseDate } from "@/utils/date";
import { haptics } from "@/utils/haptics";

import { CalendarDay } from "./CalendarDay";
import { CalendarDayHeader } from "./CalendarDayHeader";
import { CalendarHeader } from "./CalendarHeader";

interface CalendarViewProps {
  currentMonth: number;
  currentYear: number;
  setCurrentMonth: (month: number) => void;
  setCurrentYear: (year: number) => void;
  allEvents: Event[];
  allInvitedEvents: Event[];
}

export function CalendarView({
  currentMonth,
  currentYear,
  setCurrentMonth,
  setCurrentYear,
  allEvents,
  allInvitedEvents
}: CalendarViewProps) {
  const { t } = useTranslation();
  const userId = useSelector((state: UserState) => state.uid);

  const calendarWeeks = useMemo(
    () => getCalendarWeeks(currentMonth, currentYear),
    [currentMonth, currentYear]
  );
  const activeEventDays = useMemo(
    () => calculateEventActiveDays(allEvents, currentMonth, currentYear),
    [allEvents, currentMonth, currentYear]
  );
  const activeInviteDays = useMemo(
    () => calculateEventActiveDays(allInvitedEvents, currentMonth, currentYear),
    [allInvitedEvents, currentMonth, currentYear]
  );

  function onDayPress(date: Date, type: string) {
    if (type === "previous") {
      monthChange(-1);
      return;
    } else if (type === "next") {
      monthChange(1);
      return;
    }

    const selectedEvents = allEvents.filter((event: Event) => {
      const eventDate = parseDatabaseDate(event.date);
      const endDate = event.endDate ? parseDatabaseDate(event.endDate) : null;
      return dateIsInEvent(eventDate, endDate, date);
    });

    const selectedInvites = allInvitedEvents.filter((event: Event) => {
      const eventDate = parseDatabaseDate(event.date);
      const endDate = event.endDate ? parseDatabaseDate(event.endDate) : null;
      return dateIsInEvent(eventDate, endDate, date);
    });

    if (selectedEvents.length + selectedInvites.length > 1) {
      Alert.alert(
        t("calendar.calendarView.multipleEventsTitle"),
        t("calendar.calendarView.multipleEventsMessage"),
        [{ text: t("common.ok") }]
      );
      return;
    }

    if (selectedEvents.length === 1) {
      navigateToEvent(selectedEvents[0]);
    } else if (selectedInvites.length === 1) {
      navigateToEvent(selectedInvites[0]);
    }
  }

  async function navigateToEvent(event: Event) {
    haptics.soft();
    if (event.userId === userId) {
      const currentRoot = navigationRef.getRootState();
      const alreadyOnMain =
        currentRoot?.routes[currentRoot.index]?.name === "Main";

      if (!alreadyOnMain) {
        navigationRef.reset({ index: 0, routes: [{ name: "Main" }] });
      }

      const mainRoute = navigationRef
        .getRootState()
        ?.routes.find((route) => route.name === "Main");
      const eventsRoute = (mainRoute?.state as any)?.routes?.find(
        (route: any) => route.name === "Events"
      );
      const eventsKey = eventsRoute?.state?.key;

      if (eventsKey && eventsRoute.state.routes.length > 1) {
        navigationRef.dispatch({
          ...StackActions.popToTop(),
          target: eventsKey
        });
      }

      navigationRef.navigate("Main", {
        screen: "Events",
        params: {
          screen: "EventEdit",
          params: { event }
        }
      });
      return;
    }

    const userDetails = await getUserInfo(event.userId);
    if (isActiveEvent(event)) {
      const invite = await getInviteFromDatabase(event, userId);
      if (invite && userDetails) {
        navigationRef.reset(
          buildNestedResetState(
            [
              {
                name: "EventInvite",
                params: { invite, event, host: userDetails }
              }
            ],
            { background: "Main" }
          )
        );
      } else {
        Alert.alert(
          t("calendar.shared.inviteNotFoundTitle"),
          t("calendar.shared.inviteNotFoundMessage"),
          [{ text: t("common.ok") }]
        );
      }
    } else if (userDetails) {
      Alert.alert(
        t("calendar.shared.pastEventTitle"),
        t("calendar.shared.pastEventMessage"),
        [{ text: t("common.ok") }]
      );
    }
  }

  function monthChange(direction: number) {
    if (direction === 1) {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    } else {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    }
  }


  return (
    <View style={styles.container}>
      <CalendarHeader
        currentMonth={currentMonth}
        currentYear={currentYear}
        monthChange={monthChange}
      />

      <View style={styles.daysContainer}>
        <CalendarDayHeader />

        {calendarWeeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((dateObj: CalendarDate, dayIndex: number) => (
              <CalendarDay
                key={weekIndex * 7 + dayIndex}
                dateObj={dateObj}
                index={weekIndex * 7 + dayIndex}
                activeEventDays={activeEventDays}
                activeInviteDays={activeInviteDays}
                onPress={onDayPress}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendDotOwn]} />
          <Text type="caption" color={colors.gray}>
            {t("calendar.calendar.legendOwn")}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendDotInvited]} />
          <Text type="caption" color={colors.gray}>
            {t("calendar.calendar.legendInvited")}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: colors.white,
    flex: 1
  },
  daysContainer: {
    alignItems: "center",
    paddingHorizontal: 12
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    marginTop: 4
  },
  legendDot: {
    borderRadius: 4,
    height: 8,
    width: 8
  },
  legendDotInvited: {
    backgroundColor: colors.primaryTint
  },
  legendDotOwn: {
    backgroundColor: colors.primary
  },
  legendItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6
  },
  weekRow: {
    flexDirection: "row",
    gap: 1,
    marginBottom: 6
  }
});
