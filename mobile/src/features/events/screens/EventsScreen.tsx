import { useTranslation } from "react-i18next";

import { useState } from "react";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { SegmentedControl } from "@/design-system/components/buttons/SegmentedControl";
import { colors } from "@/design-system/tokens/colors";

import { CreateEventModal } from "../components/create/CreateEventModal";
import { EventsList } from "../components/list/EventsList";
import { useEventList } from "../hooks/useEventList";

interface EventsScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<EventsStackParamList, "EventsList">;
}

export function EventsScreen({ navigation, route }: EventsScreenProps) {
  const { t } = useTranslation();
  const [selectedButton, setSelectedButton] = useState("Upcoming");
  const [showModal, setShowModal] = useState(false);

  const { upcomingEvents, pastEvents, declineEvents } =
    useEventList(navigation);

  const [prevRoute, setPrevRoute] = useState(route);
  if (route !== prevRoute) {
    setPrevRoute(route);
    if (route.params?.newEvent) {
      setShowModal(true);
    }
  }

  function newEventAction() {
    setShowModal(true);
  }

  return (
    <Screen
      header={
        <RootHeader
          title={t("events.eventsScreen.title")}
          icon="book"
          accountButton={true}
          action={{
            label: t("events.eventsList.newEvent"),
            icon: "plus",
            onPress: newEventAction
          }}
        />
      }
    >
      <SegmentedControl
        selections={["Upcoming", "Past", "Declined"]}
        labels={[
          t("events.eventsScreen.upcomingTab"),
          t("events.eventsScreen.pastTab"),
          t("events.eventsScreen.declinedTab")
        ]}
        selectedButton={selectedButton}
        setSelectedButton={setSelectedButton}
        pressColor={colors.primary}
        nonPressColor={colors.gray}
      />

      <CreateEventModal showModal={showModal} setShowModal={setShowModal} />

      <EventsList
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        declineEvents={declineEvents}
        selectedButton={selectedButton}
        newEventAction={newEventAction}
      />
    </Screen>
  );
}
