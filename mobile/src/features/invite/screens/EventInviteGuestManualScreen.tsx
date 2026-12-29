import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useCallback, useEffect, useMemo, useState } from "react";

import { StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList, EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { EmptyStateContainer } from "@/components/views/EmptyStateContainer";
import { Screen } from "@/components/screen/Screen";
import { IconButton } from "@/design-system/components/buttons/IconButton";
import { SegmentedControl } from "@/design-system/components/buttons/SegmentedControl";
import { Input } from "@/design-system/components/inputs/Input";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { EventInviteUserItem } from "@/features/events/components/guest-list/EventInviteUserItem";
import {
  RSVP_RESPONSES,
  responseLabel
} from "@/features/invite/responseLabels";
import { trackInviteSent } from "@/services/analytics/events";
import { updateEventInDatabase } from "@/services/firebase/event";
import { maybeRequestReview } from "@/services/review/review";
import { UserState } from "@/store/UserSlice";
import { Event } from "@/types/Event";
import { Guest } from "@/types/Guest";
import { Invite } from "@/types/Invite";
import { User } from "@/types/User";
import { UserInvite } from "@/types/UserInvite";
import { generateUUID } from "@/utils/uuid";

interface EventInviteGuestManualScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
  route: RouteProp<EventsStackParamList, "EventInviteGuestManual">;
}

export function EventInviteGuestManualScreen({
  navigation,
  route
}: EventInviteGuestManualScreenProps) {
  const { t } = useTranslation();
  const event = route.params?.event;
  const [guestList, setGuestList] = useState<Guest[]>(event?.guestList || []);
  const [selectedButton, setSelectedButton] = useState("accept");
  const [newGuest, setNewGuest] = useState("");

  const userId = useSelector((state: UserState) => state.uid);

  const setResponse = useCallback(
    async (user: UserInvite, response: string) => {
      const newGuestList = [...guestList];
      const index = newGuestList.findIndex(
        (guest) => guest.id === user.user.uid
      );
      if (index !== -1) {
        newGuestList[index].response = response;
        setGuestList(newGuestList);
      }
    },
    [guestList]
  );

  const addGuest = useCallback(
    (name: string) => {
      const newGuestList = [...guestList];
      newGuestList.push({
        id: generateUUID(),
        name: name,
        response: selectedButton,
        type: "manual"
      });
      setGuestList(newGuestList);
    },
    [guestList, selectedButton]
  );

  const deleteGuest = useCallback(
    async (user: UserInvite) => {
      const newGuestList = [...guestList];
      const index = newGuestList.findIndex(
        (guest: Guest) => guest.id === user.user.uid
      );
      if (index !== -1) {
        newGuestList.splice(index, 1);
        setGuestList(newGuestList);
      }
    },
    [guestList]
  );

  const checkInput = useCallback(() => {
    const trimmedName = newGuest.trim();
    if (trimmedName.length === 0) {
      return false;
    }

    return true;
  }, [newGuest]);

  const handleAddGuest = useCallback(() => {
    if (!checkInput()) {
      return;
    }
    addGuest(newGuest);
    setNewGuest("");
    trackInviteSent("manual");
    maybeRequestReview();
  }, [addGuest, newGuest, checkInput]);

  const refreshUsers = useCallback(() => {}, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const newEvent = { ...event };
      newEvent.guestList = guestList;
      updateEventInDatabase(newEvent);
    }, 800);
    return () => clearTimeout(timeoutId);
  }, [guestList, event]);

  const { acceptNum, maybeNum, declineNum, sortedGuestList } = useMemo(() => {
    let finalGuestList: Guest[] = [];

    const acceptCount = guestList.filter(
      (user: Guest) => user.response === "accept"
    ).length;
    const maybeCount = guestList.filter(
      (user: Guest) => user.response === "maybe"
    ).length;
    const declineCount = guestList.filter(
      (user: Guest) => user.response === "decline"
    ).length;

    if (selectedButton === "accept") {
      finalGuestList = guestList.filter(
        (user: Guest) => user.response === "accept"
      );
    } else if (selectedButton === "maybe") {
      finalGuestList = guestList.filter(
        (user: Guest) => user.response === "maybe"
      );
    } else if (selectedButton === "decline") {
      finalGuestList = guestList.filter(
        (user: Guest) => user.response === "decline"
      );
    }

    const sortedGuestList = finalGuestList.map((guest: Guest) => {
      const user: User = {
        uid: guest.id,
        name: guest.name,
        username: "",
        email: "",
        emailVerified: false,
        pushTokens: [],
        firstName: "",
        lastName: "",
        searchName: guest.name
      };

      const invite: Invite = {
        id: guest.id,
        type: "manual",
        response: guest.response,
        recipient: guest.id,
        sender: userId,
        eventId: event?.id || ""
      };
      return { user, invite };
    });

    return {
      acceptNum: acceptCount,
      maybeNum: maybeCount,
      declineNum: declineCount,
      sortedGuestList
    };
  }, [guestList, selectedButton, userId, event]);

  return (
    <Screen
      header={
        <RootHeader
          title={t("invite.guestManual.title")}
          icon="user-edit"
          back={true}
        />
      }
    >
      <View style={styles.section}>
        <View style={styles.inputContainer}>
          <View style={styles.inputContainerInner}>
            <Input
              placeholder={t("invite.guestManual.nameHint")}
              label={t("invite.guestManual.namePlaceholder")}
              onChangeText={setNewGuest}
              onSubmitEditing={handleAddGuest}
              value={newGuest}
            />
          </View>

          <View style={styles.addButton}>
            <IconButton
              icon="plus"
              size="large"
              color={colors.primary}
              onPress={handleAddGuest}
            />
          </View>
        </View>

        <Text type="caption" color={colors.gray}>
          {t("invite.guestManual.caption")}
        </Text>
      </View>

      <SegmentedControl
        selections={RSVP_RESPONSES}
        labels={RSVP_RESPONSES.map((value) => responseLabel(t, value))}
        selectionValues={[
          acceptNum.toString(),
          maybeNum.toString(),
          declineNum.toString()
        ]}
        selectedButton={selectedButton}
        setSelectedButton={setSelectedButton}
        nonPressColor={colors.gray}
      />

      <View style={styles.userListContainer}>
        {sortedGuestList.length === 0 && (
          <EmptyStateContainer
            icon="user-plus"
            title={t("invite.guestManual.emptyTitle")}
            description={t("invite.guestManual.emptyDescription")}
          />
        )}
        {sortedGuestList.map((user: UserInvite, index: number) => {
          return (
            <EventInviteUserItem
              key={user.user.uid}
              user={user.user}
              invite={user.invite}
              event={event as Event}
              refreshUsers={refreshUsers}
              deleteGuestManual={deleteGuest}
              setResponseManual={setResponse}
            />
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addButton: {
    marginTop: 24
  },
  inputContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  inputContainerInner: {
    flex: 1
  },
  section: {
    gap: 8,
    paddingBottom: 16,
    paddingHorizontal: 16
  },
  userListContainer: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12
  }
});
