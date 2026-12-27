import { useTranslation } from "react-i18next";

import { useState } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { Button } from "@/design-system/components/buttons/Button";
import { colors } from "@/design-system/tokens/colors";

import { EventDetailsEdit } from "../components/edit/EventDetailsEdit";
import { EventItineraryEdit } from "../components/edit/EventItineraryEdit";
import { EventLocationEdit } from "../components/edit/EventLocationEdit";
import { EventMusicEdit } from "../components/edit/EventMusicEdit";
import { EventTimelineEdit } from "../components/edit/EventTimelineEdit";
import { EventToDoShoppingEdit } from "../components/edit/EventToDoShoppingEdit";
import { EventEssentialsEdit } from "../components/essentials/EventEssentialsEdit";
import { EventInvitesRSVPEdit } from "../components/guest-list/EventInvitesRSVPEdit";
import { SECTION_LABEL_KEYS } from "../constants";
import { useEventEditor } from "../hooks/useEventEditor";

const SECTION_ORDER = Object.keys(SECTION_LABEL_KEYS);

interface EventSectionScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<EventsStackParamList, "EventEditSection">;
}

export function EventSectionScreen({
  navigation,
  route
}: EventSectionScreenProps) {
  const { t } = useTranslation();
  const { event, setEvent, saveNow } = useEventEditor(route.params.event);
  const [section, setSection] = useState(route.params.section);
  const sectionIndex = SECTION_ORDER.indexOf(section);
  const previousSection =
    sectionIndex > 0 ? SECTION_ORDER[sectionIndex - 1] : null;
  const nextSection =
    sectionIndex >= 0 && sectionIndex < SECTION_ORDER.length - 1
      ? SECTION_ORDER[sectionIndex + 1]
      : null;

  function getIcon() {
    if (section === "Details") return "edit";
    if (section === "Location") return "map-marker-alt";
    if (section === "Essentials") return "file";
    if (section === "To Do") return "bars";
    if (section === "Music") return "play-circle";
    if (section === "Timeline") return "clock";
    if (section === "Invites") return "envelope";
    if (section === "Itinerary") return "calendar";
  }

  return (
    <Screen
      key={section}
      header={
        <RootHeader
          title={
            SECTION_LABEL_KEYS[section]
              ? t(SECTION_LABEL_KEYS[section])
              : section
          }
          icon={getIcon()}
          back={true}
        />
      }
      footer={
        sectionIndex >= 0 && (
          <View style={styles.footer}>
            {previousSection ? (
              <Button
                text={t(SECTION_LABEL_KEYS[previousSection])}
                leadingIcon="chevron-left"
                color={colors.white}
                textColor={colors.primary}
                size="small"
                flex={1}
                onPress={() => setSection(previousSection)}
              />
            ) : (
              <View style={styles.flex1} />
            )}
            {nextSection ? (
              <Button
                text={t(SECTION_LABEL_KEYS[nextSection])}
                trailingIcon="chevron-right"
                color={colors.primary}
                textColor={colors.white}
                size="small"
                flex={1}
                onPress={() => setSection(nextSection)}
              />
            ) : (
              <View style={styles.flex1} />
            )}
          </View>
        )
      }
    >
      {section === "Details" && (
        <EventDetailsEdit event={event} setEvent={setEvent} />
      )}

      {section === "Essentials" && (
        <EventEssentialsEdit event={event} setEvent={setEvent} />
      )}

      {section === "Location" && (
        <EventLocationEdit event={event} setEvent={setEvent} />
      )}

      {section === "To Do" && (
        <EventToDoShoppingEdit
          event={event}
          setEvent={setEvent}
          initialTab={
            section === route.params.section
              ? route.params.initialTab
              : undefined
          }
        />
      )}

      {section === "Timeline" && (
        <EventTimelineEdit event={event} setEvent={setEvent} />
      )}

      {section === "Invites" && (
        <EventInvitesRSVPEdit
          event={event}
          setEvent={setEvent}
          saveNow={saveNow}
        />
      )}

      {section === "Music" && (
        <EventMusicEdit event={event} setEvent={setEvent} />
      )}

      {section === "Itinerary" && (
        <EventItineraryEdit event={event} setEvent={setEvent} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1
  },
  footer: {
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 16
  }
});
