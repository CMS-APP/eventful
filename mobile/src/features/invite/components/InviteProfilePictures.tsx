import { useTranslation } from "react-i18next";

import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { ContactIcon } from "@/features/home/components/ContactIcon";
import { useAcceptedGuests } from "@/features/invite/hooks/useAcceptedGuests";
import { Event } from "@/types/Event";
import { User } from "@/types/User";

interface InviteProfilePicturesProps {
  event: Event;
}

const MAX_DISPLAY_GUESTS = 4;

export function InviteProfilePictures({ event }: InviteProfilePicturesProps) {
  const { t } = useTranslation();
  const accepted = useAcceptedGuests(event.id);

  const guests = accepted.slice(0, MAX_DISPLAY_GUESTS);
  const remainder = accepted.length - guests.length;

  return (
    <View style={styles.container}>
      <Text type="body">{t("invite.shared.going")}</Text>
      <View style={styles.picturesRow}>
        {guests.map((guest, index) => (
          <ContactIcon
            key={guest.uid ?? `${guest.name}-${index}`}
            user={{ uid: guest.uid ?? "", name: guest.name } as User}
            type={guest.uid ? "app" : "manual"}
            size={30}
          />
        ))}

        {guests.length === 0 && (
          <View style={styles.placeholderContainer}>
            <FontAwesome5 name="user-plus" size={14} color={colors.white} />
          </View>
        )}

        {remainder > 0 && (
          <View style={styles.remainderContainer}>
            <Text type="body" color="white">
              +{remainder}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 2.5,
    justifyContent: "flex-end"
  },
  picturesRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6
  },
  placeholderContainer: {
    alignItems: "center",
    backgroundColor: colors.primaryTint,
    borderRadius: 15,
    height: 30,
    justifyContent: "center",
    width: 30
  },
  remainderContainer: {
    alignItems: "center",
    backgroundColor: colors.primaryTint,
    borderRadius: 15,
    height: 30,
    justifyContent: "center",
    width: 30
  }
});
