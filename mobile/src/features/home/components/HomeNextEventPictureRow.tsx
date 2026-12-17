import { StyleSheet, View } from "react-native";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";
import { ContactIcon } from "@/features/home/components/ContactIcon";
import { EventGuest } from "@/services/firebase/backend";
import { User } from "@/types/User";

function GuestIcon({ guest }: { guest: EventGuest }) {
  return (
    <ContactIcon
      user={{ uid: guest.uid ?? "", name: guest.name } as User}
      type={guest.uid ? "app" : "manual"}
      size={40}
    />
  );
}

interface HomeNextEventPictureRowProps {
  accepted: EventGuest[];
}

export function HomeNextEventPictureRow({
  accepted
}: HomeNextEventPictureRowProps) {
  const maxCount = 4;
  const count = accepted.length;

  if (count <= maxCount) {
    return (
      <View style={styles.container}>
        {accepted.map((guest, index) => (
          <GuestIcon guest={guest} key={guest.uid ?? index} />
        ))}
      </View>
    );
  } else {
    const remaining = count - maxCount;
    const finalAccept = accepted.slice(0, maxCount);
    return (
      <View style={styles.container}>
        {finalAccept.map((guest, index) => (
          <GuestIcon guest={guest} key={guest.uid ?? index} />
        ))}

        <View style={styles.remainingContainer}>
          <Text type="body" color="white">
            +{remaining}
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12
  },
  remainingContainer: {
    alignItems: "center",
    backgroundColor: colors.primaryTint,
    borderRadius: 24,
    height: 40,
    justifyContent: "center",
    width: 40
  }
});
