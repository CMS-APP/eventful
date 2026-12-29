import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import { useEffect, useMemo, useState } from "react";

import { Clipboard, StyleSheet, View } from "react-native";

import { RouteProp } from "@react-navigation/native";

import { EventsStackParamList } from "@/app/navigation";
import { RootHeader } from "@/components/screen/RootHeader";
import { Screen } from "@/components/screen/Screen";
import { Button } from "@/design-system/components/buttons/Button";
import { SegmentedControl } from "@/design-system/components/buttons/SegmentedControl";
import { SwitchButton } from "@/design-system/components/buttons/SwitchButton";
import { SwitchButtonGroup } from "@/design-system/components/buttons/SwitchButtonGroup";
import { colors } from "@/design-system/tokens/colors";
import { EventInviteUserItem } from "@/features/events/components/guest-list/EventInviteUserItem";
import { LinkInviteDisclaimerModal } from "@/features/invite/components/LinkInviteDisclaimerModal";
import {
  RSVP_RESPONSES,
  responseLabel
} from "@/features/invite/responseLabels";
import {
  trackInviteLinkCopied,
  trackInviteSent
} from "@/services/analytics/events";
import {
  changeEventEnabledStatus,
  getEventInfo,
  updateEventInDatabase
} from "@/services/firebase/event";
import { generateEventLink, getRSVPWebUsers } from "@/services/firebase/invite";
import { maybeRequestReview } from "@/services/review/review";
import { UserState } from "@/store/UserSlice";
import { Event } from "@/types/Event";
import { UserInvite } from "@/types/UserInvite";
import { logError } from "@/utils/logging";
import { showSuccessToast } from "@/utils/toast";

interface EventInviteGuestLinkScreenProps {
  route: RouteProp<EventsStackParamList, "EventInviteGuestLink">;
}

export function EventInviteGuestLinkScreen({
  route
}: EventInviteGuestLinkScreenProps) {
  const { t } = useTranslation();
  const event = route.params?.event;
  const url = event
    ? "https://app.eventfulapp.com/event-response/" + event.id
    : "";
  const [enableLinkInvite, setEnableLinkInvite] = useState<boolean | undefined>(
    event?.eventLinkEnabled
  );
  const [selectedButton, setSelectedButton] = useState("accept");
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);
  const [linkList, setLinkList] = useState(route.params?.linkList || []);
  const userId = useSelector((state: UserState) => state.uid);

  const name =
    useSelector((state: UserState) => state.firstName)
      .charAt(0)
      .toUpperCase() +
    useSelector((state: UserState) => state.firstName).slice(1) +
    " " +
    useSelector((state: UserState) => state.lastName)
      .charAt(0)
      .toUpperCase() +
    useSelector((state: UserState) => state.lastName).slice(1);

  useEffect(() => {
    if (!event) return;
    const currentEvent = event;
    let cancelled = false;

    async function loadLinkInviteStatus() {
      try {
        const latest = await getEventInfo(currentEvent);
        if (!cancelled && latest) setEnableLinkInvite(latest.eventLinkEnabled);
      } catch (error) {
        logError("Error loading link invite status", error);
      }
    }

    loadLinkInviteStatus();
    return () => {
      cancelled = true;
    };
  }, [event]);

  async function createEventLink() {
    await generateEventLink(event as Event, name);
    await updateEventInDatabase({
      id: event?.id || "",
      eventLinkEnabled: true
    });
    trackInviteSent("link");
  }

  function copyUrlToClipboard() {
    Clipboard.setString(url);
    trackInviteLinkCopied();

    showSuccessToast(t("invite.guestLink.copiedMessage"));
    maybeRequestReview();
  }

  async function handleSwitchChange() {
    if (enableLinkInvite) {
      setEnableLinkInvite(false);
      await changeEventEnabledStatus(event?.id || "", false);
      await updateEventInDatabase({
        id: event?.id || "",
        eventLinkEnabled: false
      });
      return;
    }

    setShowDisclaimerModal(true);
  }

  async function handleAcceptDisclaimer() {
    setShowDisclaimerModal(false);
    setEnableLinkInvite(true);
    await createEventLink();
  }

  async function refreshLinks() {
    const linkUsers = await getRSVPWebUsers(event as Event, userId);
    setLinkList(linkUsers);
  }

  const { acceptNum, maybeNum, declineNum } = useMemo(() => {
    const acceptCount = linkList.filter(
      (user: UserInvite) => user.invite.response === "accept"
    ).length;
    const maybeCount = linkList.filter(
      (user: UserInvite) => user.invite.response === "maybe"
    ).length;
    const declineCount = linkList.filter(
      (user: UserInvite) => user.invite.response === "decline"
    ).length;
    return {
      acceptNum: acceptCount,
      maybeNum: maybeCount,
      declineNum: declineCount
    };
  }, [linkList]);

  const userList = useMemo(() => {
    if (selectedButton === "accept") {
      return linkList.filter(
        (user: UserInvite) => user.invite.response === "accept"
      );
    } else if (selectedButton === "maybe") {
      return linkList.filter(
        (user: UserInvite) => user.invite.response === "maybe"
      );
    } else if (selectedButton === "decline") {
      return linkList.filter(
        (user: UserInvite) => user.invite.response === "decline"
      );
    }
    return [];
  }, [selectedButton, linkList]);

  if (!event) {
    return null;
  }

  return (
    <>
      <LinkInviteDisclaimerModal
        presentModal={showDisclaimerModal}
        setPresentModal={setShowDisclaimerModal}
        onAccept={handleAcceptDisclaimer}
      />

      <Screen
        header={
          <RootHeader
            title={t("invite.guestLink.title")}
            icon="link"
            back={true}
          />
        }
      >
        <View style={styles.contentContainer}>
          <View style={styles.switchContainer}>
            <SwitchButtonGroup>
              <SwitchButton
                icon="link"
                title={t("invite.shared.enableLinkInvite")}
                subtitle={t("invite.guestLink.subtitle")}
                value={enableLinkInvite ?? false}
                onChange={handleSwitchChange}
              />
            </SwitchButtonGroup>

            <View
              style={
                enableLinkInvite
                  ? styles.buttonContainerEnabled
                  : styles.buttonContainerDisabled
              }
            >
              <Button
                size="small"
                color={enableLinkInvite ? colors.primary : colors.lightGray}
                text={t("invite.guestLink.copyLink")}
                onPress={copyUrlToClipboard}
                textColor={enableLinkInvite ? colors.white : colors.darkGray}
                disabled={!enableLinkInvite}
                leadingIcon={"copy"}
              />
            </View>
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
            {userList.length > 0 &&
              userList.map((user: UserInvite, index: number) => {
                return (
                  <EventInviteUserItem
                    key={user.user.uid}
                    user={user.user}
                    event={event}
                    refreshUsers={refreshLinks}
                    invite={user.invite}
                    deleteGuestManual={async () => {}}
                    setResponseManual={async () => {}}
                  />
                );
              })}
          </View>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  buttonContainerDisabled: {
    gap: 4,
    opacity: 0.5
  },
  buttonContainerEnabled: {
    gap: 4,
    opacity: 1
  },
  contentContainer: {
    gap: 12
  },
  switchContainer: {
    gap: 12,
    paddingHorizontal: 16
  },
  userListContainer: {
    gap: 12,
    paddingHorizontal: 16
  }
});
