import { useTranslation } from "react-i18next";

import { useCallback, useMemo, useState } from "react";

import { StyleSheet, View } from "react-native";

import { DateTimeButton } from "@/design-system/components/buttons/DateTimeButton";
import { DateTimeSelector } from "@/design-system/components/inputs/DateTimeSelector";
import { Input } from "@/design-system/components/inputs/Input";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { Event } from "@/types/Event";
import {
  calculateTimeDifferenceBetweenDates,
  formatTime,
  parseDatabaseDate
} from "@/utils/date";
import { haptics } from "@/utils/haptics";

interface AddActivityDateProps {
  event: Event;
  activityStartTime: Date;
  setActivityStartTime: (startTime: Date) => void;
  durationMinutesText: string;
  setDurationMinutesText: (minutes: string) => void;
}

export function AddActivityDate({
  event,
  activityStartTime,
  setActivityStartTime,
  durationMinutesText,
  setDurationMinutesText
}: AddActivityDateProps) {
  const { t } = useTranslation();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleDatePress = useCallback(() => {
    haptics.soft();
    setShowDatePicker(true);
  }, [setShowDatePicker]);

  const handleTimePress = useCallback(() => {
    haptics.soft();
    setShowTimePicker(true);
  }, [setShowTimePicker]);

  const beforeEventStart = useMemo(() => {
    return activityStartTime < parseDatabaseDate(event.date);
  }, [activityStartTime, event.date]);

  const durationMinutes = useMemo(() => {
    const n = Number(durationMinutesText);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.floor(n));
  }, [durationMinutesText]);

  const computedEndTime = useMemo(() => {
    return new Date(activityStartTime.getTime() + durationMinutes * 60000);
  }, [activityStartTime, durationMinutes]);

  const durationLabel = useMemo(() => {
    const { days, hours, minutes } = calculateTimeDifferenceBetweenDates(
      activityStartTime,
      computedEndTime
    );
    const parts: string[] = [];
    if (days) parts.push(t("events.itinerary.durationDays", { days }));
    if (hours) parts.push(t("events.itinerary.durationHours", { hours }));
    if (minutes) parts.push(t("events.itinerary.durationMinutes", { minutes }));
    return parts.length
      ? parts.join(" ")
      : t("events.itinerary.durationMinutes", { minutes: 0 });
  }, [activityStartTime, computedEndTime, t]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <DateTimeButton
          date={activityStartTime}
          title={t("events.itinerary.startDate")}
          type={"Date"}
          onPress={handleDatePress}
        />

        <DateTimeButton
          date={activityStartTime}
          title={t("events.itinerary.startTime")}
          type={"Time"}
          onPress={handleTimePress}
        />
      </View>

      {beforeEventStart && (
        <Text type="footnote" style={styles.errorText}>
          {t("events.itinerary.startBeforeEventWarning")}
        </Text>
      )}

      <Input
        placeholder={t("events.itinerary.durationPlaceholder")}
        value={durationMinutesText}
        onChangeText={setDurationMinutesText}
        keyboardType="number-pad"
        backgroundColor={colors.lightGray}
        textColor={colors.black}
      />

      <Text type="footnote" style={styles.endTimeText}>
        {t("events.itinerary.endsAt", {
          time: formatTime(computedEndTime),
          duration: durationLabel
        })}
      </Text>

      {showDatePicker && (
        <DateTimeSelector
          date={new Date(activityStartTime || new Date())}
          setDate={setActivityStartTime}
          showPicker={showDatePicker}
          setShowPicker={setShowDatePicker}
          mode="date"
        />
      )}

      {showTimePicker && (
        <DateTimeSelector
          date={new Date(activityStartTime || new Date())}
          setDate={setActivityStartTime}
          showPicker={showTimePicker}
          setShowPicker={setShowTimePicker}
          mode="time"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
    width: "100%"
  },
  endTimeText: {
    color: colors.black,
    marginTop: 2,
    opacity: 0.8
  },
  errorText: {
    color: colors.red
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12
  }
});
