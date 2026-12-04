import { useTranslation } from "react-i18next";

import { useEffect, useState } from "react";

import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { card } from "@/design-system/tokens/card";
import { colors } from "@/design-system/tokens/colors";
import { Event } from "@/types/Event";
import { calculateTimeDifference, parseDatabaseDate } from "@/utils/date";

interface NextEventCountdownProps {
  event: Event;
}

function calculateRemainingTime(event: Event) {
  if (!event) {
    return { days: 0, hours: 0, minutes: 0 };
  }

  const { difference, days, hours, minutes } = calculateTimeDifference(
    parseDatabaseDate(event.date)
  );

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0 };
  }

  return { days, hours, minutes };
}

export function NextEventCountdown({ event }: NextEventCountdownProps) {
  const { t } = useTranslation();
  const [remaining, setRemaining] = useState(() =>
    calculateRemainingTime(event)
  );

  const [prevEvent, setPrevEvent] = useState(event);
  if (event !== prevEvent) {
    setPrevEvent(event);
    setRemaining(calculateRemainingTime(event));
  }

  useEffect(() => {
    if (!event) return;

    const interval = setInterval(() => {
      setRemaining(calculateRemainingTime(event));
    }, 1000);
    return () => clearInterval(interval);
  }, [event]);

  const {
    days: remainingDays,
    hours: remainingHours,
    minutes: remainingMinutes
  } = remaining;

  return (
    <View style={styles.countdownContainer}>
      <View style={styles.countdownInnerContainer}>
        <Text type="subHeader" color={colors.black}>
          {t("home.countdown.title")}
        </Text>

        <View style={styles.countdownRow}>
          {remainingDays > 0 && (
            <View style={styles.countdownItem}>
              <Text type="header" color={colors.primaryTint}>
                {remainingDays}
              </Text>
              <Text type="body" color={colors.black}>
                {t("home.countdown.dayUnit", { count: remainingDays })}
              </Text>
            </View>
          )}

          {(remainingDays > 0 || remainingHours > 0) && (
            <View style={styles.countdownItem}>
              <Text type="header" color={colors.secondary}>
                {remainingHours}
              </Text>
              <Text type="body" color={colors.black}>
                {t("home.countdown.hourUnit", { count: remainingHours })}
              </Text>
            </View>
          )}

          {(remainingHours > 0 || remainingMinutes > 0) && (
            <View style={styles.countdownItem}>
              <Text type="header" color={colors.primary}>
                {remainingMinutes}
              </Text>
              <Text type="body" color={colors.black}>
                {t("home.countdown.minuteUnit", { count: remainingMinutes })}
              </Text>
            </View>
          )}

          {remainingDays === 0 &&
            remainingHours === 0 &&
            remainingMinutes === 0 && (
              <Text type="body" color={colors.secondary} center>
                {t("home.countdown.eventHappened")}
              </Text>
            )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  countdownContainer: {
    ...card.small,
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 24,
    flex: 2,
    justifyContent: "center"
  },
  countdownInnerContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 12
  },
  countdownItem: {
    alignItems: "center",
    width: 50
  },
  countdownRow: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 12,
    marginTop: 6
  }
});
