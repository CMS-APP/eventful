import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { IconTile } from "@/design-system/components/feedback/IconTile";
import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface PaywallFeatureProps {
  icon: keyof typeof FontAwesome5.glyphMap;
  description: string;
}

export function PaywallFeature({ icon, description }: PaywallFeatureProps) {
  return (
    <View style={styles.container}>
      <IconTile
        icon={icon}
        shape="square"
        iconSize={16}
        backgroundColor={colors.primaryTint + "26"}
        iconColor={colors.primary}
      />
      <Text type="body" color={colors.black} style={styles.description}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14
  },
  description: {
    flex: 1,
    fontFamily: "poppinsMedium",
    fontSize: 13,
    letterSpacing: 0,
    lineHeight: 18,
    textTransform: "none"
  }
});
