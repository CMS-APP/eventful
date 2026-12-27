import { useState } from "react";

import { StyleSheet, View } from "react-native";

import { useCalenderEvents } from "../hooks/useCalenderEvents";
import { CalendarView } from "./CalendarView";
import { EventsView } from "./EventsView";

export function Calendar() {
  const { allEvents, allInvitedEvents } = useCalenderEvents();
  const currentDate = new Date();
  const [currentMonth, setCurrentMonth] = useState(currentDate.getMonth());
  const [currentYear, setCurrentYear] = useState(currentDate.getFullYear());

  return (
    <View style={styles.container}>
      <CalendarView
        currentMonth={currentMonth}
        currentYear={currentYear}
        setCurrentMonth={setCurrentMonth}
        setCurrentYear={setCurrentYear}
        allEvents={allEvents}
        allInvitedEvents={allInvitedEvents}
      />

      <EventsView
        allEvents={allEvents}
        allInvitedEvents={allInvitedEvents}
        currentMonth={currentMonth}
        currentYear={currentYear}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingTop: 16
  }
});
