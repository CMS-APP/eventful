import { useTranslation } from "react-i18next";

import { useState } from "react";

import { StyleSheet, View } from "react-native";

import { StackNavigationProp } from "@react-navigation/stack";

import { AllStackParamList } from "@/app/navigation";
import { Screen } from "@/components/screen/Screen";
import { SegmentedControl } from "@/design-system/components/buttons/SegmentedControl";
import { colors } from "@/design-system/tokens/colors";
import { InvitesView } from "@/features/events/components/invite/InvitesView";

import { useEventInvites } from "../hooks/useEventInvites";

interface ContactsInvitationScreenProps {
  navigation: StackNavigationProp<AllStackParamList>;
}

const INVITATION_TAB_LABEL_KEYS: Record<string, string> = {
  Upcoming: "contacts.invitations.upcoming",
  Past: "contacts.invitations.past"
};

const INVITATION_TABS = Object.keys(INVITATION_TAB_LABEL_KEYS);

export function ContactsInvitationScreen({
  navigation
}: ContactsInvitationScreenProps) {
  const { t } = useTranslation();
  const [selectedButton, setSelectedButton] = useState("Upcoming");
  const { upcomingEvents, pastEvents } = useEventInvites(navigation);

  return (
    <Screen
      headerConfig={{
        type: "curvy",
        curvyHeaderProps: {
          title: t("contacts.shared.title"),
          subTitle: t("contacts.shared.invites"),
          color: colors.white,
          backgroundColor: colors.primary,
          icon: "inbox",
          backAction: true
        }
      }}
      nonScrollConfig={{
        paddingTop: 48
      }}
      nonScrollChildren={
        <View style={styles.segmentedControlContainer}>
          <SegmentedControl
            selections={INVITATION_TABS}
            labels={INVITATION_TABS.map((tab) =>
              t(INVITATION_TAB_LABEL_KEYS[tab])
            )}
            selectedButton={selectedButton}
            setSelectedButton={setSelectedButton}
            nonPressColor={colors.gray}
            pressColor={colors.primary}
          />
        </View>
      }
    >
      <InvitesView
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        selectedButton={selectedButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmentedControlContainer: {
    marginTop: 12
  }
});
