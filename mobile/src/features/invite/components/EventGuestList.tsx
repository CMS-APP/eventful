import { useTranslation } from "react-i18next";

import { useCallback, useState } from "react";

import { StyleSheet, View } from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { EventGuest, getEventGuestList } from "@/services/firebase/backend";
import { getUserInfo } from "@/services/firebase/user";
import { Event } from "@/types/Event";
import { logError } from "@/utils/logging";

import { GuestRow } from "./GuestRow";

interface EventGuestListProps {
  event: Event;
}

export function EventGuestList({ event }: EventGuestListProps) {
  const { t } = useTranslation();
  const [guests, setGuests] = useState<(EventGuest & { username?: string })[]>(
    []
  );

  const fetchData = useCallback(async () => {
    try {
      const guests = await getEventGuestList(event.id);
      const withUsernames = await Promise.all(
        guests.map(async (guest) =>
          guest.uid
            ? {
                ...guest,
                username: (await getUserInfo(guest.uid))?.username
              }
            : guest
        )
      );
      setGuests(withUsernames);
    } catch (error) {
      logError("Error fetching guest list", error);
    }
  }, [event.id]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  return (
    <View style={styles.container}>
      <Text type="subHeader" color={colors.black}>
        {t("invite.guestList.invitedGuests")}
      </Text>

      {guests.length === 0 && (
        <EmptyStateContainer
          title={t("invite.guestList.emptyTitle")}
          description={t("invite.guestList.emptyDescription")}
          icon="users"
        />
      )}

      {guests.map((guest, index) => (
        <GuestRow
          key={`${guest.name}-${index}`}
          name={guest.name}
          uid={guest.uid}
          username={guest.username}
          response={guest.response}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12
  }
});
