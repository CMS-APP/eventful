import { StyleSheet, View } from "react-native";

import { FontAwesome5 } from "@expo/vector-icons";

import { Text } from "@/design-system/components/text/Text";
import { colors } from "@/design-system/tokens/colors";

interface PaywallFeatureProps {
  icon: keyof typeof FontAwesome5.glyphMap;
  description: string;
}

export function PaywallFeature({ icon, description }: PaywallFeatureProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconTile}>
        <FontAwesome5 name={icon} size={16} color={colors.primary} />
      </View>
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
  },
  iconTile: {
    alignItems: "center",
    backgroundColor: colors.primaryTint + "26",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40
  }
});
