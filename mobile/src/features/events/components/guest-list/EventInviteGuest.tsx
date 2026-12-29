import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { FontAwesome5 } from "@expo/vector-icons";

import { EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { UserRowSkeletonList } from "@/components/views/UserRowSkeleton";
import { Divider } from "@/design-system/components/layout/Divider";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { ContactsSearch } from "@/features/contacts/components/ContactsSearch";

import { useEventInviteFollowing } from "../../hooks/useEventInviteFollowing";
import { EventInviteGuestItem } from "./EventInviteGuestItem";

interface EventInviteGuestProps {
  route: RouteProp<EventsStackParamList, "EventInviteGuest">;
}

export function EventInviteGuest({ route }: EventInviteGuestProps) {
  const { t } = useTranslation();
  const event = route.params.event;

  const {
    guests,
    otherUsers,
    loading,
    searching,
    search,
    setSearch,
    refreshInvites
  } = useEventInviteFollowing(event);
  const hasSearch = search.trim() !== "";
  const noResults =
    !loading && !searching && guests.length === 0 && otherUsers.length === 0;

  return (
    <Screen
      header={
        <RootHeader
          title={t("events.inviteGuests.title")}
          icon="user-plus"
          back={true}
        />
      }
    >
      <View style={styles.container}>
        <ContactsSearch
          search={search}
          setSearch={setSearch}
          showSeparator={false}
        />

        <Divider />

        <View style={styles.contentContainer}>
          {loading && <UserRowSkeletonList pictureSize={36} />}

          {noResults && hasSearch && (
            <View style={styles.noResultsContainer}>
              <FontAwesome5 name="search" size={24} color={colors.darkGray} />
              <Text type="body" style={styles.noResultsText}>
                {t("events.inviteGuests.noUsersFound")}
              </Text>
            </View>
          )}

          {noResults && !hasSearch && (
            <EmptyStateContainer
              title={t("events.inviteGuests.emptyTitle")}
              description={t("events.inviteGuests.emptyDescription")}
              icon="user-plus"
            />
          )}

          {!loading && (guests.length > 0 || otherUsers.length > 0) && (
            <View style={styles.usersContainer}>
              {guests.map((guest) => (
                <EventInviteGuestItem
                  key={guest.user.uid}
                  guest={guest}
                  event={event}
                  refreshInvites={refreshInvites}
                />
              ))}
              {otherUsers.map(({ user, followState }) => (
                <EventInviteGuestItem
                  key={user.uid}
                  guest={{ user, invited: false, inviteId: null }}
                  event={event}
                  refreshInvites={refreshInvites}
                  followState={followState}
                />
              ))}
            </View>
          )}

          {!loading && searching && (
            <UserRowSkeletonList count={3} pictureSize={36} />
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12
  },
  contentContainer: {
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16
  },
  noResultsContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    marginHorizontal: 12,
    marginTop: 12
  },
  noResultsText: {
    flex: 1,
    flexShrink: 1,
    textAlign: "left"
  },
  usersContainer: {
    alignItems: "center",
    gap: 12,
    width: "100%"
  }
});
