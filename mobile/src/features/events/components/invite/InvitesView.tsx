import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { InviteEventCard } from "@/features/invite/components/InviteEventCard";
import { Event } from "@/types/Event";

interface InvitesViewProps {
  selectedButton: string;
  upcomingEvents: Event[];
  pastEvents: Event[];
}

export function InvitesView({
  selectedButton,
  upcomingEvents,
  pastEvents
}: InvitesViewProps) {
  const { t } = useTranslation();
  const renderEvents = (events: Event[], past = false) =>
    events.length > 0 ? (
      <View style={styles.eventsContainer}>
        {events.map((event) => (
          <InviteEventCard key={event.id} event={event} disabled={past} />
        ))}
      </View>
    ) : (
      <View style={styles.emptyStateContainer}>
        <EmptyStateContainer
          title={t("events.invitesView.emptyTitle")}
          description={t("events.invitesView.emptyDescription")}
          icon="inbox"
        />
      </View>
    );

  return (
    <View>
      {selectedButton === "Upcoming" && renderEvents(upcomingEvents)}
      {selectedButton === "Past" && renderEvents(pastEvents, true)}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyStateContainer: {
    marginHorizontal: 12,
    marginVertical: 12
  },
  eventsContainer: {
    gap: 12,
    marginHorizontal: 12,
    marginVertical: 12
  }
});
