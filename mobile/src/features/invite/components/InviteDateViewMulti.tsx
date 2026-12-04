import { Timestamp } from "@react-native-firebase/firestore";
import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import {
  formatMonth,
  formatTime,
  formatWeekday,
  parseDatabaseDate
} from "@/utils/date";

interface InviteDateViewMultiProps {
  date: Timestamp;
  startDate: boolean;
  endDate: boolean;
}

export function InviteDateViewMulti({
  date,
  startDate = false
}: InviteDateViewMultiProps) {
  const { t } = useTranslation();
  const eventDate = parseDatabaseDate(date);
  const day = eventDate.getDate();
  const month = formatMonth(eventDate, "long");
  const dayName = formatWeekday(eventDate, "short");
  const time = formatTime(eventDate);

  return (
    <View style={styles.container}>
      <Text type="caption" color={colors.gray} center>
        {t(startDate ? "invite.dateMulti.from" : "invite.dateMulti.to")}
      </Text>
      <Text type="caption" color={colors.black} center style={styles.month}>
        {month}
      </Text>
      <Text type="title" color={colors.primary} center style={styles.day}>
        {day}
      </Text>
      <Text type="caption" color={colors.black} center>
        {dayName} · {time}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  day: {
    marginVertical: 4
  },
  month: {
    marginTop: 4
  }
});
