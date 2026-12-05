import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";

import { QuickAddButton } from "./QuickAddButton";

const QUICK_ADD_KEYS = [
  "events.itineraryQuickAdd.arrivals",
  "events.itineraryQuickAdd.setup",
  "events.itineraryQuickAdd.food",
  "events.itineraryQuickAdd.drinks",
  "events.itineraryQuickAdd.photos",
  "events.itineraryQuickAdd.speeches",
  "events.itineraryQuickAdd.games",
  "events.itineraryQuickAdd.cleanUp",
  "events.itineraryQuickAdd.taxiTravel"
];

export function ItineraryQuickAdd({
  onQuickAdd
}: {
  onQuickAdd: (title: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text type="body" color="white" style={styles.title}>
        {t("events.itinerary.quickAddTitle")}
      </Text>
      <View style={styles.buttonsContainer}>
        {QUICK_ADD_KEYS.map((key) => (
          <QuickAddButton
            key={key}
            title={t(key)}
            onPress={() => onQuickAdd(t(key))}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  container: {
    gap: 12
  },
  title: {
    textAlign: "left"
  }
});
