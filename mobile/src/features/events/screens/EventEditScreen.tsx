import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useState } from "react";

import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View
} from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, EventsStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { IconButton } from "@/design-system/components/buttons/IconButton";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { HomeNextEvent } from "@/features/home/components/HomeNextEvent";
import {
  deleteEventFromDatabase,
  getEventsFromDatabase
} from "@/services/firebase/event";
import { deleteEventInvitesFromDatabase } from "@/services/firebase/invite";
import { createNotificationsForEvents } from "@/services/pushNotifications";
import { UserState } from "@/store/UserSlice";
import { showOptionsAlert } from "@/utils/alertModal";
import { formatDate } from "@/utils/date";
import { haptics } from "@/utils/haptics";
import { log } from "@/utils/logging";
import { showErrorToast } from "@/utils/toast";

import { SectionButton } from "../components/edit/SectionButton";
import { useEventEditor } from "../hooks/useEventEditor";

interface EventEditScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<EventsStackParamList, "EventEdit">;
}

export function EventEditScreen({ navigation, route }: EventEditScreenProps) {
  const { t } = useTranslation();
  const originalEvent = route.params.event;
  const { event } = useEventEditor(originalEvent);

  const [scrollY, setScrollY] = useState(0);
  const userId = useSelector((state: UserState) => state.uid);

  function goToSection(section: string) {
    (navigation as StackNavigationProp<EventsStackParamList>).navigate(
      "EventEditSection",
      {
        event,
        section
      }
    );
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setScrollY(-event.nativeEvent.contentOffset.y);
  }

  async function deleteEvent() {
    try {
      await deleteEventFromDatabase(event.id);
      await deleteEventInvitesFromDatabase(event.id);
      const { upcomingEvents } = await getEventsFromDatabase(userId);
      await createNotificationsForEvents(upcomingEvents);
    } catch (error) {
      log(`Error Deleting Event: ${error}`, "error");
      showErrorToast(t("events.eventEdit.errorDeleting"));
    }
  }

  function deleteEventAlert() {
    showOptionsAlert(
      t("events.eventEdit.deleteTitle"),
      t("events.eventEdit.deleteMessage"),
      [
        {
          text: t("common.cancel"),
          style: "cancel"
        },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            await deleteEvent();
            navigation.goBack();
            haptics.error();
          }
        }
      ]
    );
  }

  if (!event) {
    return (
      <View style={styles.notFoundContainer}>
        <Text>{t("events.eventEdit.notFound")}</Text>
      </View>
    );
  }

  return (
    <Screen
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: event.name.trim() || t("events.eventEdit.headerFallbackTitle"),
          subTitle: formatDate(event.date),
          color: colors.white,
          backgroundColor: colors.primary,
          icon: "book",
          backAction: true,
          accountButton: false
        },
        backgroundColor: colors.primary
      }}
      contentConfig={{
        tabBarPresent: true,
        backgroundColor: colors.lightGray
      }}
      handleScroll={handleScroll}
    >
      <View
        style={[
          styles.animatedBackground,
          {
            top: -scrollY - 100,
            height: scrollY + 100
          }
        ]}
      />

      <View style={styles.contentContainer}>
        <View style={styles.trashButtonContainer}>
          <IconButton
            iconName={"trash"}
            onPress={deleteEventAlert}
            size="small"
            color={colors.primary}
            marginBottom={0}
            marginTop={0}
          />
        </View>

        <View style={styles.buttonRow}>
          <SectionButton
            color={colors.primary}
            icon="edit"
            title={t("events.sections.details")}
            onPress={() => goToSection("Details")}
          />

          <SectionButton
            color={colors.primary}
            icon="map-marker-alt"
            title={t("events.sections.location")}
            onPress={() => goToSection("Location")}
          />

          <SectionButton
            color={colors.primaryTint}
            icon="file"
            title={t("events.sections.essentials")}
            onPress={() => goToSection("Essentials")}
          />
        </View>

        <View style={styles.buttonRow}>
          <SectionButton
            color={colors.gray}
            icon="bars"
            title={t("events.sections.toDo")}
            onPress={() => goToSection("To Do")}
          />

          <SectionButton
            color={colors.secondary}
            icon="play-circle"
            title={t("events.sections.music")}
            onPress={() => goToSection("Music")}
          />

          <SectionButton
            color={colors.primaryTint2}
            icon="clock"
            title={t("events.sections.timeline")}
            onPress={() => goToSection("Timeline")}
          />
        </View>

        <View style={styles.buttonRow}>
          <SectionButton
            color={colors.darkGray}
            icon="envelope"
            title={t("events.sections.invites")}
            onPress={() => goToSection("Invites")}
          />

          <SectionButton
            color={colors.primary}
            icon="calendar"
            title={t("events.sections.itinerary")}
            onPress={() => goToSection("Itinerary")}
          />
          <View style={styles.flex1} />
        </View>
      </View>

      <HomeNextEvent title={false} event={event} edit />
    </Screen>
  );
}

const styles = StyleSheet.create({
  animatedBackground: {
    backgroundColor: colors.white,
    left: 0,
    position: "absolute",
    right: 0
  },
  buttonRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 24
  },
  contentContainer: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    gap: 16,
    marginBottom: 16,
    paddingBottom: 16,
    paddingTop: 16
  },
  flex1: {
    flex: 1
  },
  notFoundContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  },
  trashButtonContainer: {
    alignItems: "flex-end",
    paddingHorizontal: 24
  }
});
