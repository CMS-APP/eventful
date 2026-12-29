import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useEffect } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp, StackActions } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { radius } from "@/design-system/tokens/radius";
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
import { logError } from "@/utils/logging";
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

  const userId = useSelector((state: UserState) => state.uid);
  const returnTo = route.params.returnTo;

  useEffect(() => {
    if (returnTo !== "Calendar") return;

    return navigation.addListener("beforeRemove", (e) => {
      if (e.data.action.type !== "GO_BACK" && e.data.action.type !== "POP") {
        return;
      }
      e.preventDefault();
      navigation.getParent()?.navigate("Calendar");
      navigation.dispatch(StackActions.popToTop());
    });
  }, [navigation, returnTo]);

  function goToSection(section: string) {
    (navigation as StackNavigationProp<EventsStackParamList>).navigate(
      "EventEditSection",
      {
        event,
        section
      }
    );
  }

  async function deleteEvent() {
    try {
      await deleteEventInvitesFromDatabase(event);
      await deleteEventFromDatabase(event.id);
      const { upcomingEvents } = await getEventsFromDatabase(userId);
      await createNotificationsForEvents(upcomingEvents);
    } catch (error) {
      logError("Error Deleting Event", error);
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
      header={
        <RootHeader
          title={event.name.trim() || t("events.eventEdit.headerFallbackTitle")}
          subTitle={
            event.multiDate && event.endDate
              ? t("events.eventEdit.dateRange", {
                  start: formatDate(event.date),
                  end: formatDate(event.endDate)
                })
              : formatDate(event.date)
          }
          icon="book"
          back={true}
          action={{
            icon: "trash",
            onPress: deleteEventAlert
          }}
        />
      }
    >
      <View style={styles.container}>
        <View style={styles.topOverscroll} />
        <View style={styles.bottomOverscroll} />

        <View style={styles.contentContainer}>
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
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bottomOverscroll: {
    backgroundColor: colors.lightGray,
    height: 1000,
    left: 0,
    position: "absolute",
    right: 0,
    top: "100%"
  },
  buttonRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16
  },
  container: {
    backgroundColor: colors.lightGray
  },
  contentContainer: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: radius.headerCurve,
    borderBottomRightRadius: radius.headerCurve,
    gap: 16,
    marginBottom: 24,
    paddingBottom: 24,
    paddingHorizontal: 24
  },
  flex1: {
    flex: 1
  },
  notFoundContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  },
  topOverscroll: {
    backgroundColor: colors.white,
    bottom: "100%",
    height: 1000,
    left: 0,
    position: "absolute",
    right: 0
  }
});
