import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { EventInviteStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { StackHeader } from "@/components/screen/StackHeader";
import { ItineraryList } from "@/features/events/components/edit/components/itinerary/ItineraryList";

type Props = NativeStackScreenProps<
  EventInviteStackParamList,
  "EventInviteItinerary"
>;

export function EventInviteItineraryScreen({ route }: Props) {
  const { t } = useTranslation();
  const { event } = route.params;

  return (
    <Screen
      header={
        <StackHeader title={t("invite.itinerary.title")} icon="calendar" />
      }
    >
      <View style={styles.container}>
        <ItineraryList
          event={event}
          itinerary={event.itinerary || []}
          onActivityPress={() => {}}
          theme="light"
          disabled={true}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 16 }
});
