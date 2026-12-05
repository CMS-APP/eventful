import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { getWeekdayNamesFromMonday } from "@/utils/date";

export function CalendarDayHeader() {
  const days = getWeekdayNamesFromMonday("short").map((day) =>
    day.toLocaleLowerCase()
  );
  return (
    <View style={styles.daysRow}>
      {days.map((day) => (
        <View key={day} style={styles.day}>
          <Text type="body" style={styles.dayText}>
            {day}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  day: {
    flex: 1
  },
  dayText: {
    fontSize: 12,
    textAlign: "center"
  },
  daysRow: {
    flexDirection: "row",
    marginBottom: 12
  }
});
