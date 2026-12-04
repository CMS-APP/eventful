import { Timestamp } from "@react-native-firebase/firestore";

import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import {
  formatMonth,
  formatTime,
  formatWeekday,
  parseDatabaseDate
} from "@/utils/date";

interface InviteDateViewProps {
  date: Timestamp;
}

export function InviteDateView({ date }: InviteDateViewProps) {
  const eventDate = parseDatabaseDate(date);
  const day = eventDate.getDate();
  const dayName = formatWeekday(eventDate, "long");
  const month = formatMonth(eventDate, "long");
  const time = formatTime(eventDate);
  const year = eventDate.getFullYear();

  return (
    <View>
      <View style={styles.row}>
        <View style={styles.column}>
          <Text
            type="subHeader"
            center
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {dayName}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.column}>
          <Text type="caption" color={colors.gray} center>
            {month}
          </Text>
          <Text type="title" color={colors.primary} center>
            {day}
          </Text>
          <Text type="caption" color={colors.gray} center>
            {year}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.column}>
          <Text
            type="subHeader"
            center
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {time}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  },
  divider: {
    backgroundColor: colors.lightGray,
    height: "100%",
    width: 1
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 12
  }
});
